<?php
/**
 * Plugin Name: Ambition Form Guard
 * Description: Layered spam protection for the Jetpack contact forms: Cloudflare Turnstile, honeypot, rate limit, duplicate and malformed-message checks. Spam is refused before it is saved or emailed.
 * Version: 1.0.0
 * Requires at least: 6.4
 * Requires PHP: 8.0
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/includes/class-agfg-store.php';
require_once __DIR__ . '/includes/class-agfg-turnstile.php';
require_once __DIR__ . '/includes/class-agfg-guard.php';
require_once __DIR__ . '/includes/class-agfg-form.php';
require_once __DIR__ . '/includes/class-agfg-settings.php';

const AGFG_VERSION = '1.0.0';
define( 'AGFG_URL', plugin_dir_url( __FILE__ ) );

register_activation_hook( __FILE__, array( 'AGFG_Store', 'install' ) );

// The Simple CAPTCHA plugin would add a second Turnstile check to the same forms, and a token only works once.
// Its login and WooCommerce options are left alone.
add_filter( 'pre_option_cfturnstile_jetpack', static fn() => '0' );

AGFG_Guard::boot();
AGFG_Form::boot();
AGFG_Settings::boot();
