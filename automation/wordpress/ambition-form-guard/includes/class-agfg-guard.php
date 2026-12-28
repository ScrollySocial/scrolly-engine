<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Runs inside Jetpack's own submission handler, on the server, after Jetpack has checked required fields and email
 * addresses and before anything is saved or emailed. The AJAX and plain-POST routes both pass through it, so skipping
 * the page and posting straight to the site changes nothing.
 */
final class AGFG_Guard {
	const HONEYPOT = 'agfg_leave_blank';

	const MAX_FIELDS  = 40;
	const MAX_MESSAGE = 5000;
	const MAX_SHORT   = array(
		'name'    => 100,
		'email'   => 254,
		'subject' => 200,
	);

	/** Fields that are part of the form's plumbing, with the longest value each can sensibly have. */
	const PLUMBING = array(
		'jetpack_contact_form_jwt'   => 30000,
		'jetpack_form_fill_duration' => 20,
		'contact-form-id'            => 100,
		'contact-form-hash'          => 100,
		'action'                     => 100,
		'is_block'                   => 10,
		'page'                       => 10,
		'_wpnonce'                   => 50,
		'_wp_http_referer'           => 2000,
		'cf-turnstile-response'      => 2048,
		self::HONEYPOT               => 1000,
	);

	private static ?WP_Error $rejection = null;

	public static function boot(): void {
		add_filter( 'jetpack_contact_form_is_spam', array( __CLASS__, 'check' ), 1 );
		// Nothing hooked in between can turn a refusal back into an accepted message.
		add_filter( 'jetpack_contact_form_is_spam', static fn( $is_spam ) => self::$rejection ?? $is_spam, PHP_INT_MAX );
	}

	public static function rejection(): ?WP_Error {
		return self::$rejection;
	}

	public static function fallback_email(): string {
		return (string) get_option( 'agfg_fallback_email', 'hello@theambitiondepartment.com' );
	}

	/** @return mixed WP_Error stops Jetpack before it saves or emails; anything else passes through unchanged. */
	public static function check( $is_spam ) {
		$post   = wp_unslash( $_POST ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- public form; Jetpack checks its own signed token first.
		$failed = self::first_failure( $post );
		if ( null === $failed ) {
			return $is_spam;
		}
		AGFG_Store::count_blocked( $failed[0] );
		self::$rejection = new WP_Error( 'agfg_' . $failed[0], $failed[1] );
		return self::$rejection;
	}

	/** @return array{0:string,1:string}|null Reason and the message the visitor sees. Cheapest checks first. */
	private static function first_failure( array $post ): ?array {
		$email_us = sprintf( 'If this keeps happening, email us at %s.', self::fallback_email() );

		$trap = $post[ self::HONEYPOT ] ?? null;
		if ( ! is_string( $trap ) ) {
			return array( 'bypass', "We couldn't send your message. Please reload the page and try again. $email_us" );
		}
		if ( '' !== $trap ) {
			return array( 'honeypot', "We couldn't send your message. Please reload the page and try again. $email_us" );
		}

		$fields    = array_diff_key( $post, self::PLUMBING );
		$malformed = self::malformed( $post, $fields );
		if ( $malformed ) {
			return array( 'malformed', $malformed );
		}

		$ip = self::visitor();
		if ( AGFG_Store::hit_window( 'ip10', $ip, 10 * MINUTE_IN_SECONDS ) > (int) apply_filters( 'agfg_limit_10_minutes', 6 )
			|| AGFG_Store::hit_window( 'ipday', $ip, DAY_IN_SECONDS ) > (int) apply_filters( 'agfg_limit_day', 25 ) ) {
			return array( 'rate', 'You have sent several messages in a short time. Please wait 10 minutes and try again, or email us at ' . self::fallback_email() . '.' );
		}

		if ( AGFG_Turnstile::enabled() ) {
			$token = $post['cf-turnstile-response'] ?? '';
			switch ( AGFG_Turnstile::verify( is_string( $token ) ? $token : '' ) ) {
				case 'fail':
					return array( 'turnstile', "We couldn't confirm the security check. Please try sending again. $email_us" );
				case 'expired':
					return array( 'turnstile', "The security check timed out. Please try sending again. $email_us" );
				// Cloudflare being down or a wrong key is our problem, not the customer's: the other checks still apply.
				case 'bad_secret':
					self::note_problem( 'bad_secret' );
					break;
				case 'unreachable':
					self::note_problem( 'unreachable' );
					break;
				default:
					if ( get_option( 'agfg_problem' ) ) {
						delete_option( 'agfg_problem' );
					}
			}
		}

		return self::repeated( $fields, $email_us );
	}

	private static function malformed( array $post, array $fields ): ?string {
		$generic = 'Something in this message could not be read. Please check it and try again.';
		if ( count( $fields ) > self::MAX_FIELDS ) {
			return $generic;
		}
		foreach ( array_intersect_key( $post, self::PLUMBING ) as $key => $value ) {
			if ( ! is_string( $value ) || strlen( $value ) > self::PLUMBING[ $key ] ) {
				return $generic;
			}
		}
		foreach ( $fields as $key => $value ) {
			$kind = self::kind( (string) $key );
			// Only tick-box groups send lists, and never for a name, email or subject.
			if ( is_array( $value ) && ( $kind || count( $value ) > self::MAX_FIELDS ) ) {
				return $generic;
			}
			foreach ( (array) $value as $text ) {
				if ( ! is_string( $text ) || ( '' !== $text && '' === wp_check_invalid_utf8( $text ) ) ) {
					return $generic;
				}
				$text = str_replace( "\r\n", "\n", $text );
				// Control characters never come from a keyboard; line breaks in a one-line field are an email-header trick.
				if ( preg_match( $kind ? '/[\x00-\x1F\x7F]/' : '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $text ) ) {
					return $generic;
				}
				$max = $kind ? self::MAX_SHORT[ $kind ] : self::MAX_MESSAGE;
				if ( mb_strlen( $text, 'UTF-8' ) > $max ) {
					return sprintf( 'Your %s is too long. Please keep it under %s characters.', $kind ? $kind : 'message', number_format( $max ) );
				}
				if ( 'email' === $kind && '' !== $text && ! is_email( trim( $text ) ) ) {
					return 'Please enter a valid email address.';
				}
			}
		}
		return null;
	}

	/** Jetpack names fields after their label, for example g124-email. */
	private static function kind( string $key ): string {
		return preg_match( '/-(name|email|subject)(?:-\d+)?$/', $key, $m ) ? $m[1] : '';
	}

	/** Runs last, so a message only counts as "received" once every other check has passed. */
	private static function repeated( array $fields, string $email_us ): ?array {
		$body  = '';
		$email = '';
		foreach ( $fields as $key => $value ) {
			$kind = self::kind( (string) $key );
			$text = implode( ' ', (array) $value );
			if ( 'email' === $kind ) {
				$email .= strtolower( trim( $text ) );
			} elseif ( 'name' !== $kind ) {
				$body .= "\n" . $text;
			}
		}
		// Case, spacing and punctuation are ignored, so small edits don't make it a new message.
		$body = trim( mb_strtolower( (string) preg_replace( '/[^\p{L}\p{N}]+/u', ' ', $body ), 'UTF-8' ) );

		if ( ! AGFG_Store::claim( 'dup:' . AGFG_Store::hash( "$email|$body" ), DAY_IN_SECONDS ) ) {
			return array( 'duplicate', 'We already received this message, so there is no need to send it again. To add something, change the message and send it.' );
		}
		// The same text from many addresses is a mailing. Two or three can be honest: people copy privacy-request templates.
		if ( mb_strlen( $body, 'UTF-8' ) >= 40 && AGFG_Store::hit_window( 'bulk', $body, DAY_IN_SECONDS ) > 3 ) {
			return array( 'duplicate', "We couldn't send this message because the same text was already sent several times. $email_us" );
		}
		return null;
	}

	/** The visitor's address, or network for IPv6, where one person holds a whole /64. */
	private static function visitor(): string {
		$public = static fn( $ip ) => filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE );
		$ip     = (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( ! $public( $ip ) && ! empty( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) {
			// Behind the host's own proxy. Only the last entry was added by that proxy; earlier ones can be faked.
			$hops = explode( ',', (string) $_SERVER['HTTP_X_FORWARDED_FOR'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$last = trim( end( $hops ) );
			$ip   = $public( $last ) ? $last : $ip;
		}
		$packed = filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6 ) ? inet_pton( $ip ) : false;
		return $packed ? bin2hex( substr( $packed, 0, 8 ) ) : $ip;
	}

	private static function note_problem( string $problem ): void {
		if ( get_option( 'agfg_problem' ) !== $problem ) {
			update_option( 'agfg_problem', $problem, false );
		}
	}
}
