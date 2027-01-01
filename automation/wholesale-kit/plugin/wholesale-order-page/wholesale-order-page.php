<?php
/**
 * Plugin Name: Wholesale Order Page
 * Description: One page where shops order in sets at your wholesale price and pay at your normal WooCommerce checkout. Checks your minimum, takes resale certificates and leaves your retail prices alone.
 * Version: 1.0.0
 * Author: The Ambition Department
 * Author URI: https://theambitiondepartment.com
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Update URI: https://theambitiondepartment.com/wholesale-order-page
 * Text Domain: wholesale-order-page
 */

defined( 'ABSPATH' ) || exit;

define( 'WOP_VERSION', '1.0.0' );
define( 'WOP_DIR', plugin_dir_path( __FILE__ ) );
define( 'WOP_URL', plugin_dir_url( __FILE__ ) );

require WOP_DIR . 'includes/rules.php';
require WOP_DIR . 'includes/settings.php';
require WOP_DIR . 'includes/products.php';

add_action(
	'before_woocommerce_init',
	function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'cart_checkout_blocks', __FILE__, true );
		}
	}
);

add_action(
	'plugins_loaded',
	function () {
		if ( ! class_exists( 'WooCommerce' ) ) {
			return;
		}
		require WOP_DIR . 'includes/certificates.php';
		require WOP_DIR . 'includes/orders.php';
		require WOP_DIR . 'includes/cart.php';
		require WOP_DIR . 'includes/form.php';
		require WOP_DIR . 'includes/browse.php';
		require WOP_DIR . 'includes/admin.php';
		require WOP_DIR . 'includes/product-tab.php';
		require WOP_DIR . 'includes/sheet.php';
		require WOP_DIR . 'includes/updates.php';
		require WOP_DIR . 'includes/privacy.php';
		if ( defined( 'WP_CLI' ) && WP_CLI ) {
			require WOP_DIR . 'includes/cli.php';
		}
	}
);

register_activation_hook(
	__FILE__,
	function () {
		if ( ! wp_next_scheduled( 'wop_clean_up' ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'wop_clean_up' );
		}
	}
);
register_deactivation_hook(
	__FILE__,
	function () {
		wp_clear_scheduled_hook( 'wop_clean_up' );
	}
);
