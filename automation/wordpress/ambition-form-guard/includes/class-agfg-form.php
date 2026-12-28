<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Adds the hidden pieces to each Jetpack contact form. Nothing is visible unless Cloudflare needs the visitor to act. */
final class AGFG_Form {
	public static function boot(): void {
		add_filter( 'jetpack_contact_form_html', array( __CLASS__, 'add_fields' ), 20 );
	}

	public static function add_fields( $html ) {
		if ( ! is_string( $html ) || ! str_contains( $html, '</form>' ) || str_contains( $html, AGFG_Guard::HONEYPOT ) ) {
			return $html;
		}
		self::enqueue();

		// Above the submit button, so a check that needs a click comes before it in reading and tab order.
		$at = false;
		foreach ( array( "<p class='contact-submit'", '<div class="wp-block-jetpack-button', '<div class="wp-block-button', '</form>' ) as $marker ) {
			$at = strpos( $html, $marker );
			if ( false !== $at ) {
				break;
			}
		}
		$html = substr_replace( $html, self::fields(), $at, 0 );

		// Without JavaScript the page reloads, and Jetpack doesn't show our reason itself.
		$rejection = AGFG_Guard::rejection();
		if ( $rejection && ! wp_doing_ajax() ) {
			$html = '<div class="contact-form__error show-errors" role="alert">' . esc_html( $rejection->get_error_message() ) . '</div>' . $html;
		}
		return $html;
	}

	private static function fields(): string {
		$id  = wp_unique_id( 'agfg-blank-' );
		$out = '<div class="agfg-extra" aria-hidden="true" style="position:absolute!important;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap">'
			. '<label for="' . esc_attr( $id ) . '">Leave this field blank</label>'
			. '<input type="text" id="' . esc_attr( $id ) . '" name="' . esc_attr( AGFG_Guard::HONEYPOT ) . '" value="" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true" data-bwignore /></div>';
		if ( AGFG_Turnstile::enabled() ) {
			$email = AGFG_Guard::fallback_email();
			$out  .= '<div class="agfg-turnstile"></div>'
				. '<noscript><p>This form needs JavaScript for its security check. You can email us instead: <a href="mailto:' . esc_attr( $email ) . '">' . esc_html( $email ) . '</a></p></noscript>';
		}
		return $out . '<div class="agfg-status" role="status"></div>';
	}

	private static function enqueue(): void {
		if ( wp_script_is( 'agfg-form' ) ) {
			return;
		}
		wp_enqueue_script( 'agfg-form', AGFG_URL . 'assets/form.js', array(), AGFG_VERSION, array( 'in_footer' => true ) );
		wp_add_inline_script(
			'agfg-form',
			'window.agfgConfig=' . wp_json_encode(
				array(
					'siteKey' => AGFG_Turnstile::keys()['site'],
					'action'  => AGFG_Turnstile::ACTION,
					'email'   => AGFG_Guard::fallback_email(),
				)
			) . ';',
			'before'
		);
	}
}
