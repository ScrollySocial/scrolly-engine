<?php
/**
 * New versions, in WordPress's own Updates screen. WordPress asks about this plugin here because of its "Update URI".
 * What's sent to theambitiondepartment.com is the order number and email the owner typed in, and nothing else.
 */

defined( 'ABSPATH' ) || exit;

if ( ! defined( 'WOP_UPDATE_URL' ) ) {
	define( 'WOP_UPDATE_URL', 'https://theambitiondepartment.com/wp-json/ambition/v1/wholesale-order-page' );
}

function wop_update_who() {
	return array_merge( array( 'order' => '', 'email' => '' ), (array) get_option( 'wop_updates', array() ) );
}

/** Asks for the newest version. Returns its details, or array( 'error' => why ). */
function wop_update_ask() {
	static $said = null;
	if ( null !== $said ) {
		return $said;
	}
	$r    = wp_remote_post( WOP_UPDATE_URL, array( 'timeout' => 8, 'user-agent' => 'Wholesale Order Page/' . WOP_VERSION, 'body' => wop_update_who() ) );
	$body = is_wp_error( $r ) || 200 !== wp_remote_retrieve_response_code( $r ) ? null : json_decode( wp_remote_retrieve_body( $r ), true );
	$said = is_array( $body ) && preg_match( '/^\d+(\.\d+)+$/', (string) ( $body['version'] ?? '' ) ) ? $body : array( 'error' => 'We couldn\'t reach theambitiondepartment.com. Try again later.' );
	return $said;
}

add_filter(
	'update_plugins_' . wp_parse_url( 'https://theambitiondepartment.com', PHP_URL_HOST ),
	function ( $update, $data, $file ) {
		if ( plugin_basename( WOP_DIR . 'wholesale-order-page.php' ) !== $file ) {
			return $update;
		}
		$new = wop_update_ask();
		if ( isset( $new['error'] ) ) {
			return $update;
		}
		return array(
			'slug'         => 'wholesale-order-page',
			'version'      => $new['version'],
			'url'          => 'https://theambitiondepartment.com',
			'package'      => esc_url_raw( (string) ( $new['package'] ?? '' ) ),
			'requires'     => sanitize_text_field( $new['requires'] ?? '' ),
			'requires_php' => sanitize_text_field( $new['requires_php'] ?? '' ),
			'tested'       => sanitize_text_field( $new['tested'] ?? '' ),
		);
	},
	10,
	3
);

/** "View details" on the Plugins screen. */
add_filter(
	'plugins_api',
	function ( $result, $action, $args ) {
		if ( 'plugin_information' !== $action || 'wholesale-order-page' !== ( $args->slug ?? '' ) ) {
			return $result;
		}
		$new = wop_update_ask();
		return isset( $new['error'] ) ? new WP_Error( 'wop_update', $new['error'] ) : (object) array(
			'name'          => 'Wholesale Order Page',
			'slug'          => 'wholesale-order-page',
			'version'       => $new['version'],
			'author'        => 'The Ambition Department',
			'requires'      => sanitize_text_field( $new['requires'] ?? '' ),
			'requires_php'  => sanitize_text_field( $new['requires_php'] ?? '' ),
			'tested'        => sanitize_text_field( $new['tested'] ?? '' ),
			'download_link' => esc_url_raw( (string) ( $new['package'] ?? '' ) ),
			'sections'      => array( 'changelog' => wpautop( wp_kses_post( (string) ( $new['changes'] ?? '' ) ) ) ),
		);
	},
	10,
	3
);

/** Without an order number there's nothing to download, so say where to add it. */
add_action(
	'in_plugin_update_message-' . plugin_basename( WOP_DIR . 'wholesale-order-page.php' ),
	function ( $data, $new ) {
		if ( empty( $new->package ) ) {
			echo ' <a href="' . esc_url( admin_url( 'admin.php?page=wholesale-order-page#wop-updates' ) ) . '">Add your order number to update here.</a>';
		}
	},
	10,
	2
);

/** Saves the order number and email, and says whether they work. Returns array( worked, message ). */
function wop_update_save( $order, $email ) {
	$order = preg_replace( '/\D/', '', is_scalar( $order ) ? (string) $order : '' );
	$email = sanitize_email( is_scalar( $email ) ? (string) $email : '' );
	update_option( 'wop_updates', array( 'order' => $order, 'email' => $email ), false );
	delete_site_transient( 'update_plugins' );
	if ( '' === $order && '' === $email ) {
		return array( true, 'Removed. You can still download new versions from My Account on theambitiondepartment.com.' );
	}
	$new = wop_update_ask();
	if ( isset( $new['error'] ) ) {
		return array( false, $new['error'] . ' Your order number is saved.' );
	}
	if ( empty( $new['package'] ) ) {
		return array( false, 'We can\'t find that order. Use the order number and email from your receipt for this kit.' );
	}
	return array( true, version_compare( $new['version'], WOP_VERSION, '>' ) ? 'That works. Version ' . $new['version'] . ' is ready on your Plugins screen.' : 'That works, and you have the newest version. New ones will show on your Plugins screen.' );
}
