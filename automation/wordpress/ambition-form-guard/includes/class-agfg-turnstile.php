<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class AGFG_Turnstile {
	const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
	const ACTION     = 'contact';

	/**
	 * wp-config.php constants first, then this plugin's settings, then keys already saved in Simple CAPTCHA.
	 * The two keys always come from the same place, because a mixed pair can't work.
	 *
	 * @return array{site:string,secret:string}
	 */
	public static function keys(): array {
		$pairs = array(
			array(
				defined( 'CF_TURNSTILE_SITE_KEY' ) ? CF_TURNSTILE_SITE_KEY : '',
				defined( 'CF_TURNSTILE_SECRET_KEY' ) ? CF_TURNSTILE_SECRET_KEY : '',
			),
			array( get_option( 'agfg_site_key', '' ), get_option( 'agfg_secret_key', '' ) ),
			array( get_option( 'cfturnstile_key', '' ), get_option( 'cfturnstile_secret', '' ) ),
		);
		foreach ( $pairs as $pair ) {
			if ( $pair[0] && $pair[1] ) {
				return array(
					'site'   => trim( (string) $pair[0] ),
					'secret' => trim( (string) $pair[1] ),
				);
			}
		}
		return array(
			'site'   => '',
			'secret' => '',
		);
	}

	public static function enabled(): bool {
		return '' !== self::keys()['site'];
	}

	/**
	 * Asks Cloudflare about a token.
	 *
	 * @return string 'pass', 'fail', 'expired', 'bad_secret' or 'unreachable'.
	 */
	public static function verify( string $token, ?string $secret = null ): string {
		// Cloudflare's limit is 2,048 characters. Refusing longer ones here means nobody can force an error reply.
		if ( '' === $token || strlen( $token ) > 2048 ) {
			return 'fail';
		}
		$response = wp_remote_post(
			self::VERIFY_URL,
			array(
				'timeout' => 8,
				'body'    => array(
					'secret'   => $secret ?? self::keys()['secret'],
					'response' => $token,
				),
			)
		);
		$data     = is_wp_error( $response ) ? null : json_decode( wp_remote_retrieve_body( $response ), true );
		if ( ! is_array( $data ) || ! isset( $data['success'] ) ) {
			return 'unreachable';
		}
		if ( true === $data['success'] ) {
			return self::is_ours( $data ) ? 'pass' : 'fail';
		}
		$codes = (array) ( $data['error-codes'] ?? array() );
		if ( array_intersect( $codes, array( 'invalid-input-secret', 'missing-input-secret' ) ) ) {
			return 'bad_secret';
		}
		if ( in_array( 'internal-error', $codes, true ) ) {
			return 'unreachable';
		}
		return in_array( 'timeout-or-duplicate', $codes, true ) ? 'expired' : 'fail';
	}

	/** A token solved on another site, or for another form, doesn't count here. */
	private static function is_ours( array $data ): bool {
		if ( ! empty( $data['metadata']['result_with_testing_key'] ) ) {
			return true; // Cloudflare's published test keys report a dummy hostname.
		}
		$bare = static fn( $host ) => preg_replace( '/^www\./', '', strtolower( (string) $host ) );
		return $bare( $data['hostname'] ?? '' ) === $bare( wp_parse_url( home_url(), PHP_URL_HOST ) )
			&& self::ACTION === ( $data['action'] ?? '' );
	}
}
