<?php
/** Extras that make a long list easier to shop: a bigger look at one product, and ordering again from a past order. */

defined( 'ABSPATH' ) || exit;

/* ---------- a bigger look ---------- */

/** Photos and description for one product on the wholesale page. Anyone who can see the page can ask for it. */
function wop_look() {
	$id      = absint( $_GET['id'] ?? 0 ); // phpcs:ignore WordPress.Security.NonceVerification -- only reads what the page already shows.
	$product = 'publish' === get_post_status( wop_settings()['page_id'] ) || current_user_can( 'manage_woocommerce' ) ? wc_get_product( $id ) : null;
	$sold    = false;
	foreach ( $product && $product->is_type( array( 'simple', 'variable' ) ) ? array_merge( array( $id ), $product->get_children() ) : array() as $one ) {
		if ( wop_item( $one ) ) {
			$sold = true;
			break;
		}
	}
	if ( ! $sold ) {
		wp_send_json_error( null, 404 );
	}
	$photos  = array();
	foreach ( array_slice( array_unique( array_filter( array_merge( array( $product->get_image_id() ), $product->get_gallery_image_ids() ) ) ), 0, 8 ) as $image ) {
		$big = wp_get_attachment_image_url( $image, 'woocommerce_single' );
		if ( $big ) {
			$photos[] = array( 'big' => $big, 'small' => wp_get_attachment_image_url( $image, 'woocommerce_gallery_thumbnail' ), 'alt' => (string) get_post_meta( $image, '_wp_attachment_image_alt', true ) );
		}
	}
	$text = array();
	foreach ( array( $product->get_short_description(), $product->get_description() ) as $part ) {
		$part = trim( wp_kses_post( wpautop( strip_shortcodes( excerpt_remove_blocks( $part ) ) ) ) );
		if ( '' !== $part && ! in_array( $part, $text, true ) ) {
			$text[] = $part;
		}
	}
	wp_send_json_success( array( 'photos' => $photos, 'text' => implode( '', $text ) ) );
}
add_action( 'wp_ajax_wop_look', 'wop_look' );
add_action( 'wp_ajax_nopriv_wop_look', 'wop_look' );

/* ---------- order again ---------- */

/** A past order as numbers for the page's boxes, at today's set sizes. Null when it has nothing wholesale in it. */
function wop_past_order( $order ) {
	$picks  = array();
	$gone   = array();
	$pieces = 0;
	foreach ( $order->get_items() as $line ) {
		if ( ! $line->get_meta( '_wop' ) ) {
			continue;
		}
		$id   = (int) ( $line->get_variation_id() ? $line->get_variation_id() : $line->get_product_id() );
		$item = wop_item( $id );
		$qty  = (int) $line->get_quantity();
		$pieces += $qty;
		if ( $item && ( null === $item['left'] || $item['left'] >= ( $item['mix'] ? 1 : $item['set'] ) ) ) {
			$picks[ $id ] = ( $picks[ $id ] ?? 0 ) + ( $item['mix'] ? $qty : max( 1, (int) round( $qty / $item['set'] ) ) );
		} else {
			$gone[] = wp_strip_all_tags( $line->get_name() );
		}
	}
	if ( ! $pieces ) {
		return null;
	}
	$date = $order->get_date_created();
	$s    = wop_settings();
	return array(
		'id'    => $order->get_id(),
		'date'  => $date ? wc_format_datetime( $date ) : '#' . $order->get_order_number(),
		'size'  => $pieces . ' ' . ( 1 === $pieces ? $s['piece'] : $s['pieces'] ),
		'picks' => $picks,
		'gone'  => $gone,
	);
}

/** The logged-in shop's last few wholesale orders, and the one they asked for, if it's theirs. */
function wop_past_orders() {
	$user = get_current_user_id();
	if ( ! $user ) {
		return array();
	}
	$asked  = absint( $_GET['wop_again'] ?? 0 ); // phpcs:ignore WordPress.Security.NonceVerification -- fills in a form, changes nothing.
	$orders = wc_get_orders( array( 'customer_id' => $user, 'status' => array( 'processing', 'completed', 'on-hold' ), 'limit' => 20, 'orderby' => 'date', 'order' => 'DESC' ) );
	$one    = $asked ? wc_get_order( $asked ) : null;
	if ( $one instanceof WC_Order && (int) $one->get_customer_id() === $user && ! in_array( $asked, array_map( function ( $o ) { return $o->get_id(); }, $orders ), true ) ) {
		array_unshift( $orders, $one );
	}
	$past = array();
	foreach ( $orders as $order ) {
		$p = $order instanceof WC_Order && ( count( $past ) < 3 || $order->get_id() === $asked ) ? wop_past_order( $order ) : null;
		if ( $p ) {
			$past[] = $p;
		}
	}
	return $past;
}

/** The page's address with a past order filled in, or '' when this order isn't all wholesale or the page isn't live. */
function wop_again_url( $order ) {
	$page = (int) wop_settings()['page_id'];
	if ( ! $order instanceof WC_Order || ! $order->has_status( array( 'processing', 'completed', 'on-hold' ) ) || 'publish' !== get_post_status( $page ) ) {
		return '';
	}
	$lines = $order->get_items();
	foreach ( $lines as $line ) {
		if ( ! $line->get_meta( '_wop' ) ) {
			return '';
		}
	}
	return $lines ? add_query_arg( 'wop_again', $order->get_id(), get_permalink( $page ) ) : '';
}

/** WooCommerce's own button goes straight to the cart. For a wholesale order, ours opens the page, so it can be changed first. */
add_action(
	'woocommerce_order_details_after_order_table',
	function ( $order ) {
		$url = is_user_logged_in() ? wop_again_url( $order ) : '';
		if ( $url ) {
			remove_action( 'woocommerce_order_details_after_order_table', 'woocommerce_order_again_button' );
			echo '<p class="order-again"><a class="button wp-element-button" href="' . esc_url( $url ) . '">Order again</a></p>';
		}
	},
	5
);
add_filter(
	'woocommerce_my_account_my_orders_actions',
	function ( $actions, $order ) {
		$url = wop_again_url( $order );
		return $url ? $actions + array( 'wop-again' => array( 'url' => $url, 'name' => 'Order again' ) ) : $actions;
	},
	10,
	2
);
