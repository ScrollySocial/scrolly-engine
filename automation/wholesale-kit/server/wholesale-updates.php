<?php
/**
 * Plugin Name: Wholesale Order Page updates
 * Description: Tells the Wholesale Order Page plugin about new versions, and gives the file to people who bought the kit.
 * Version: 1.0.0
 *
 * For theambitiondepartment.com only, never in the customer download. See README.md next to this file.
 * Settings live in the option amb_wholesale_update: product (id of the kit in WooCommerce), zip (path of the plugin zip
 * inside wp-content/uploads/woocommerce_uploads, which the web can't open), version, requires, requires_php, tested, changes.
 */

defined( 'ABSPATH' ) || exit;

function amb_wu_settings() {
	return array_merge( array( 'product' => 0, 'zip' => '', 'version' => '', 'requires' => '', 'requires_php' => '', 'tested' => '', 'changes' => '' ), (array) get_option( 'amb_wholesale_update', array() ) );
}

/** The plugin zip, only if it sits inside WooCommerce's protected folder. */
function amb_wu_zip() {
	$home = realpath( wp_upload_dir()['basedir'] . '/woocommerce_uploads' );
	$path = $home ? realpath( $home . '/' . amb_wu_settings()['zip'] ) : false;
	return $path && is_file( $path ) && 0 === strpos( $path, $home . DIRECTORY_SEPARATOR ) && '.zip' === substr( $path, -4 ) ? $path : '';
}

/** A paid order, not refunded, that holds the kit. */
function amb_wu_bought( $order ) {
	if ( ! $order instanceof WC_Order || ! $order->has_status( array( 'processing', 'completed' ) ) ) {
		return false;
	}
	foreach ( $order->get_items() as $item ) {
		if ( amb_wu_settings()['product'] && (int) $item->get_product_id() === (int) amb_wu_settings()['product'] ) {
			return $item->get_quantity() + $order->get_qty_refunded_for_item( $item->get_id() ) > 0;
		}
	}
	return false;
}

function amb_wu_sign( $order_id, $until ) {
	return hash_hmac( 'sha256', $order_id . '|' . $until, wp_salt( 'auth' ) . 'wholesale-update' );
}

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'ambition/v1',
			'/wholesale-order-page',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => function ( $r ) {
					$s     = amb_wu_settings();
					$say   = array_intersect_key( $s, array_flip( array( 'version', 'requires', 'requires_php', 'tested', 'changes' ) ) );
					$id    = absint( $r['order'] );
					$email = strtolower( trim( sanitize_email( (string) $r['email'] ) ) );
					$tries = 'amb_wu_' . md5( (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
					$wrong = (int) get_transient( $tries );
					if ( $id && $email && $wrong < 20 && amb_wu_zip() ) {
						$order = wc_get_order( $id );
						if ( amb_wu_bought( $order ) && hash_equals( strtolower( $order->get_billing_email() ), $email ) ) {
							$until          = time() + 3 * DAY_IN_SECONDS; // WordPress asks again twice a day.
							$say['package'] = add_query_arg( array( 'order' => $id, 'until' => $until, 'sign' => amb_wu_sign( $id, $until ) ), rest_url( 'ambition/v1/wholesale-order-page/file' ) );
						} else {
							set_transient( $tries, $wrong + 1, HOUR_IN_SECONDS );
						}
					}
					$out = new WP_REST_Response( $say );
					$out->header( 'Cache-Control', 'no-store' );
					return $out;
				},
			)
		);
		register_rest_route(
			'ambition/v1',
			'/wholesale-order-page/file',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => function ( $r ) {
					$id    = absint( $r['order'] );
					$until = absint( $r['until'] );
					$zip   = amb_wu_zip();
					if ( ! $zip || $until < time() || ! hash_equals( amb_wu_sign( $id, $until ), (string) $r['sign'] ) || ! amb_wu_bought( wc_get_order( $id ) ) ) {
						return new WP_Error( 'amb_wu', 'This download link has run out. Check for updates again in WordPress.', array( 'status' => 403 ) );
					}
					nocache_headers();
					header( 'Content-Type: application/zip' );
					header( 'Content-Disposition: attachment; filename="wholesale-order-page.zip"' );
					header( 'Content-Length: ' . filesize( $zip ) );
					readfile( $zip );
					exit;
				},
			)
		);
	}
);
