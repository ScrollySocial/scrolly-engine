<?php
/** Who the order is for (business name, purchase order number), and finding wholesale orders in the owner's order list. */

defined( 'ABSPATH' ) || exit;

/** The business name: typed on the page, or the company on the shop's account. */
function wop_business() {
	$name = WC()->session ? (string) WC()->session->get( 'wop_business' ) : '';
	return '' !== $name ? $name : ( WC()->customer ? (string) WC()->customer->get_billing_company() : '' );
}

function wop_po() {
	return WC()->session ? (string) WC()->session->get( 'wop_po' ) : '';
}

/** Keeps what was typed above "Check out", and fills in the company at checkout. Returns what's wrong, or ''. */
function wop_keep_who( $business, $po ) {
	$clean    = function ( $v, $most ) {
		$v = is_scalar( $v ) ? trim( sanitize_text_field( $v ) ) : '';
		return function_exists( 'mb_substr' ) ? mb_substr( $v, 0, $most ) : substr( $v, 0, $most );
	};
	$business = $clean( $business, 100 );
	WC()->session->set( 'wop_business', $business );
	WC()->session->set( 'wop_po', $clean( $po, 50 ) );
	if ( '' === $business ) {
		return 'Please add your business name.';
	}
	if ( WC()->customer && '' === (string) WC()->customer->get_billing_company() ) {
		WC()->customer->set_billing_company( $business );
		WC()->customer->save();
	}
	return '';
}

/** A purchase order number belongs to one order, so it's forgotten once that order has gone through. */
add_action(
	'woocommerce_cart_emptied',
	function () {
		if ( WC()->session ) {
			WC()->session->set( 'wop_po', null );
		}
	}
);

/** The PO number under the totals: on the thank-you page, in My Account and in the emails to both sides. */
add_filter(
	'woocommerce_get_order_item_totals',
	function ( $rows, $order ) {
		$po = (string) $order->get_meta( '_wop_po' );
		if ( '' !== $po ) {
			$rows['wop_po'] = array( 'label' => 'PO number:', 'value' => esc_html( $po ) );
		}
		return $rows;
	},
	10,
	2
);

/* ---------- the owner's order list. WooCommerce has two kinds: the newer one, and the older one built on posts ---------- */

function wop_order_columns( $columns ) {
	$at = array_search( 'order_status', array_keys( $columns ), true );
	$at = false === $at ? count( $columns ) : $at + 1;
	return array_slice( $columns, 0, $at, true ) + array( 'wop' => 'Wholesale' ) + array_slice( $columns, $at, null, true );
}
function wop_order_column( $column, $order ) {
	if ( 'wop' !== $column ) {
		return;
	}
	$order = $order instanceof WC_Order ? $order : wc_get_order( $order );
	if ( ! $order || ! $order->get_meta( '_wop_order' ) ) {
		echo '<span aria-hidden="true">&ndash;</span><span class="screen-reader-text">Not wholesale</span>';
		return;
	}
	$who = (string) $order->get_meta( '_wop_business' );
	$who = '' !== $who ? $who : $order->get_billing_company();
	$po  = (string) $order->get_meta( '_wop_po' );
	echo '<strong>Wholesale</strong>' . ( $who ? '<br>' . esc_html( $who ) : '' ) . ( '' !== $po ? '<br>PO ' . esc_html( $po ) : '' );
}
add_filter( 'manage_woocommerce_page_wc-orders_columns', 'wop_order_columns', 20 );
add_filter( 'manage_edit-shop_order_columns', 'wop_order_columns', 20 );
add_action( 'manage_woocommerce_page_wc-orders_custom_column', 'wop_order_column', 10, 2 );
add_action( 'manage_shop_order_posts_custom_column', 'wop_order_column', 10, 2 );

function wop_order_filter_choice() {
	$pick = sanitize_key( $_GET['wop_orders'] ?? '' ); // phpcs:ignore WordPress.Security.NonceVerification -- only changes what's listed.
	return in_array( $pick, array( 'wholesale', 'retail' ), true ) ? $pick : '';
}
function wop_order_filter( $type ) {
	if ( 'shop_order' !== $type ) {
		return;
	}
	echo '<label class="screen-reader-text" for="wop-orders">Wholesale or retail</label><select name="wop_orders" id="wop-orders">';
	foreach ( array( '' => 'Wholesale and retail', 'wholesale' => 'Wholesale orders', 'retail' => 'Retail orders' ) as $value => $name ) {
		echo '<option value="' . esc_attr( $value ) . '"' . selected( wop_order_filter_choice(), $value, false ) . '>' . esc_html( $name ) . '</option>';
	}
	echo '</select>';
}
add_action( 'woocommerce_order_list_table_restrict_manage_orders', 'wop_order_filter' );
add_action( 'restrict_manage_posts', 'wop_order_filter' );

function wop_order_filter_query( $args ) {
	$pick = wop_order_filter_choice();
	if ( $pick ) {
		$args['meta_query']   = (array) ( $args['meta_query'] ?? array() ); // phpcs:ignore WordPress.DB.SlowDBQuery
		$args['meta_query'][] = 'wholesale' === $pick ? array( 'key' => '_wop_order', 'value' => '1' ) : array( 'key' => '_wop_order', 'compare' => 'NOT EXISTS' );
	}
	return $args;
}
add_filter( 'woocommerce_shop_order_list_table_prepare_items_query_args', 'wop_order_filter_query' );
add_filter(
	'request',
	function ( $args ) {
		return is_admin() && 'shop_order' === ( $args['post_type'] ?? '' ) ? wop_order_filter_query( $args ) : $args;
	}
);

/** The search box on the order list finds PO numbers and business names too. */
function wop_order_search( $keys ) {
	return array_merge( (array) $keys, array( '_wop_po', '_wop_business' ) );
}
add_filter( 'woocommerce_order_table_search_query_meta_keys', 'wop_order_search' );
add_filter( 'woocommerce_shop_order_search_fields', 'wop_order_search' );

/** Our own marker on an order line isn't for the shop owner to read. */
add_filter(
	'woocommerce_hidden_order_itemmeta',
	function ( $keys ) {
		$keys[] = '_wop';
		return $keys;
	}
);
