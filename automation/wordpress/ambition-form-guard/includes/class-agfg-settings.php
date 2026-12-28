<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Settings → Form Spam Protection. */
final class AGFG_Settings {
	const PAGE   = 'agfg';
	const LABELS = array(
		'turnstile' => 'Failed the Cloudflare check',
		'honeypot'  => 'Filled in the hidden field',
		'bypass'    => 'Skipped the form page',
		'rate'      => 'Too many messages from one visitor',
		'duplicate' => 'Repeated message',
		'malformed' => 'Too long or unreadable',
	);

	public static function boot(): void {
		add_action( 'admin_menu', static fn() => add_options_page( 'Form Spam Protection', 'Form Spam Protection', 'manage_options', self::PAGE, array( __CLASS__, 'page' ) ) );
		add_action( 'admin_post_agfg_save', array( __CLASS__, 'save' ) );
		add_action( 'admin_notices', array( __CLASS__, 'problem_notice' ) );
	}

	public static function save(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'You are not allowed to change these settings.', '', array( 'response' => 403 ) );
		}
		check_admin_referer( 'agfg_save' );
		$text   = static fn( $key ) => isset( $_POST[ $key ] ) && is_string( $_POST[ $key ] ) ? sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) : '';
		$site   = $text( 'agfg_site_key' );
		$secret = $text( 'agfg_secret_key' );
		$email  = sanitize_email( $text( 'agfg_fallback_email' ) );
		if ( is_email( $email ) ) {
			update_option( 'agfg_fallback_email', $email );
		}

		if ( ! empty( $_POST['agfg_remove'] ) ) {
			delete_option( 'agfg_site_key' );
			delete_option( 'agfg_secret_key' );
			delete_option( 'agfg_problem' );
			self::finish( 'removed' );
		}
		// The saved secret is never sent back to the browser, so an empty box means "keep it".
		$secret = '' !== $secret ? $secret : (string) get_option( 'agfg_secret_key', '' );
		if ( '' === $site && '' === $secret ) {
			self::finish( 'saved' );
		}
		if ( '' === $site || '' === $secret ) {
			self::finish( 'incomplete' );
		}
		if ( $site === $secret ) {
			self::finish( 'same' );
		}
		// A made-up token always fails, but Cloudflare says so differently when the secret itself is wrong.
		$result = AGFG_Turnstile::verify( 'settings-check', $secret );
		if ( 'bad_secret' === $result ) {
			self::finish( 'bad_secret' );
		}
		update_option( 'agfg_site_key', $site );
		update_option( 'agfg_secret_key', $secret, false );
		delete_option( 'agfg_problem' );
		self::finish( 'unreachable' === $result ? 'unchecked' : 'on' );
	}

	private static function finish( string $status ): void {
		wp_safe_redirect( admin_url( 'options-general.php?page=' . self::PAGE . '&agfg=' . $status ) );
		exit;
	}

	public static function problem_notice(): void {
		$problem = get_option( 'agfg_problem' );
		if ( ! $problem || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$text = 'bad_secret' === $problem
			? 'Cloudflare does not accept the Turnstile secret key, so contact forms are running without that check. The other spam checks still work.'
			: 'The last contact form message could not be checked with Cloudflare, so it was let through on the other spam checks. This clears itself after the next successful check.';
		printf(
			'<div class="notice notice-warning"><p><strong>Form Spam Protection:</strong> %s <a href="%s">Open settings</a></p></div>',
			esc_html( $text ),
			esc_url( admin_url( 'options-general.php?page=' . self::PAGE ) )
		);
	}

	public static function page(): void {
		$cache    = 'Now click Clear Cache in the top bar, so visitors get the updated form.';
		$messages = array(
			'on'         => array( 'success', "Saved. Cloudflare accepted the secret key and Turnstile is on. $cache Then send yourself a test message from the Contact page." ),
			'unchecked'  => array( 'warning', "Saved, but Cloudflare could not be reached to check the secret key. $cache Then send yourself a test message." ),
			'saved'      => array( 'success', 'Saved.' ),
			'removed'    => array( 'success', "The keys were removed. $cache" ),
			'incomplete' => array( 'error', 'Keys not saved: Turnstile needs both the site key and the secret key.' ),
			'same'       => array( 'error', 'Keys not saved: the same key is in both boxes. Cloudflare gives you two different keys.' ),
			'bad_secret' => array( 'error', 'Keys not saved: Cloudflare does not recognise that secret key. Copy it again from Cloudflare.' ),
		);
		$status   = isset( $_GET['agfg'] ) ? sanitize_key( $_GET['agfg'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$own_key  = (string) get_option( 'agfg_site_key', '' );
		$has_own  = '' !== $own_key && get_option( 'agfg_secret_key' );
		$totals   = AGFG_Store::blocked_totals();
		if ( defined( 'CF_TURNSTILE_SITE_KEY' ) && defined( 'CF_TURNSTILE_SECRET_KEY' ) ) {
			$state = 'On, using the keys in wp-config.php. Those override the boxes below.';
		} elseif ( $has_own ) {
			$state = 'On.';
		} elseif ( AGFG_Turnstile::enabled() ) {
			$state = 'On, using the keys saved in the Cloudflare Turnstile plugin.';
		} else {
			$state = 'Off until you add both keys. The other spam checks are already working.';
		}
		?>
		<div class="wrap">
			<h1>Form Spam Protection</h1>
			<?php if ( isset( $messages[ $status ] ) ) : ?>
				<div class="notice notice-<?php echo esc_attr( $messages[ $status ][0] ); ?>"><p><?php echo esc_html( $messages[ $status ][1] ); ?></p></div>
			<?php endif; ?>
			<p><strong>Cloudflare Turnstile:</strong> <?php echo esc_html( $state ); ?></p>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="agfg_save">
				<?php wp_nonce_field( 'agfg_save' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row"><label for="agfg_site_key">Site key</label></th>
						<td><input class="regular-text code" type="text" id="agfg_site_key" name="agfg_site_key" value="<?php echo esc_attr( $own_key ); ?>" autocomplete="off" aria-describedby="agfg_site_help">
						<p class="description" id="agfg_site_help">Free from <a href="https://dash.cloudflare.com/?to=/:account/turnstile">Cloudflare → Turnstile</a>. Add a widget for <code><?php echo esc_html( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ); ?></code> and choose Managed.</p></td>
					</tr>
					<tr>
						<th scope="row"><label for="agfg_secret_key">Secret key</label></th>
						<td><input class="regular-text code" type="password" id="agfg_secret_key" name="agfg_secret_key" value="" autocomplete="new-password" aria-describedby="agfg_secret_help">
						<p class="description" id="agfg_secret_help"><?php echo $has_own ? 'A secret key is saved. Leave this empty to keep it.' : 'Shown next to the site key in Cloudflare.'; ?></p></td>
					</tr>
					<tr>
						<th scope="row"><label for="agfg_fallback_email">Help email</label></th>
						<td><input class="regular-text" type="email" id="agfg_fallback_email" name="agfg_fallback_email" value="<?php echo esc_attr( AGFG_Guard::fallback_email() ); ?>" aria-describedby="agfg_email_help">
						<p class="description" id="agfg_email_help">Shown to a visitor whose message can't be sent, so a real customer can still reach you.</p></td>
					</tr>
					<?php if ( $has_own ) : ?>
					<tr>
						<th scope="row">Remove keys</th>
						<td><label><input type="checkbox" name="agfg_remove" value="1"> Remove both keys and turn Turnstile off</label></td>
					</tr>
					<?php endif; ?>
				</table>
				<?php submit_button( 'Save' ); ?>
			</form>
			<h2>Blocked in the last 30 days</h2>
			<table class="widefat striped" style="max-width:480px"><tbody>
				<?php foreach ( self::LABELS as $reason => $label ) : ?>
					<tr><th scope="row"><?php echo esc_html( $label ); ?></th><td><?php echo esc_html( number_format_i18n( $totals[ $reason ] ?? 0 ) ); ?></td></tr>
				<?php endforeach; ?>
			</tbody></table>
		</div>
		<?php
	}
}
