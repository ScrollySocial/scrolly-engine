<?php
/** Wholesale lines in the normal WooCommerce cart and checkout. A wholesale line is one that carries 'wop' => 1. */

defined( 'ABSPATH' ) || exit;

function wop_line_id( $line ) {
	return (int) ( ! empty( $line['variation_id'] ) ? $line['variation_id'] : ( $line['product_id'] ?? 0 ) );
}

/** The wholesale lines in the cart, in the shape wop_problems() reads. A product taken off the page since keeps no price. */
function wop_cart_lines() {
	$lines = array();
	if ( WC()->cart ) {
		foreach ( WC()->cart->get_cart() as $key => $line ) {
			if ( ! empty( $line['wop'] ) ) {
				$id            = wop_line_id( $line );
				$item          = wop_item( $id );
				$lines[ $key ] = ( $item ? $item : array( 'name' => $line['data']->get_name(), 'price' => 0, 'set' => 1, 'addon' => false, 'mix' => false, 'gone' => true ) ) + array( 'id' => $id, 'qty' => (int) $line['quantity'] );
			}
		}
	}
	return $lines;
}

function wop_cart_has_retail() {
	return WC()->cart && count( WC()->cart->get_cart() ) > count( wop_cart_lines() );
}

/** What's already in the cart, as the numbers typed on the page, to fill in the page when a shop comes back to change something. */
function wop_cart_sets() {
	$sets = array();
	foreach ( wop_cart_lines() as $l ) {
		$sets[ $l['id'] ] = ( $sets[ $l['id'] ] ?? 0 ) + ( $l['mix'] ? $l['qty'] : intdiv( $l['qty'], $l['set'] ) );
	}
	return $sets;
}

/** The certificate for this order: the one added in this visit, or the one kept for the shop's account. Its stored name, or ''. */
function wop_session_cert() {
	if ( ! wop_settings()['certificate'] ) {
		return '';
	}
	$name = WC()->session ? (string) WC()->session->get( 'wop_cert' ) : '';
	return wop_cert_path( $name ) ? $name : wop_kept_cert( WC()->customer ? WC()->customer->get_id() : 0 );
}

/**
 * Ids of products in the cart as wholesale lines (options and their parent product). Read straight from the saved
 * session, because WooCommerce asks about stock while the cart itself is still loading.
 */
function wop_ids_in_cart() {
	$ids = (array) ( $GLOBALS['wop_adding'] ?? array() );
	if ( function_exists( 'WC' ) && WC()->session ) {
		foreach ( (array) WC()->session->get( 'cart' ) as $line ) {
			if ( ! empty( $line['wop'] ) ) {
				$ids[] = (int) $line['product_id'];
				$ids[] = (int) ( $line['variation_id'] ?? 0 );
			}
		}
	}
	return array_filter( $ids );
}

/* ---------- price ---------- */

add_action(
	'woocommerce_before_calculate_totals',
	function ( $cart ) {
		$wholesale = 0;
		foreach ( $cart->get_cart() as $line ) {
			$item = ! empty( $line['wop'] ) ? wop_item( wop_line_id( $line ) ) : null;
			if ( $item ) {
				$line['data']->set_price( $item['price'] );
				++$wholesale;
			}
		}
		// A resale certificate covers an order that is all wholesale. The customer is only touched when this plugin set it.
		if ( WC()->customer && WC()->session ) {
			$exempt = $wholesale && count( $cart->get_cart() ) === $wholesale && wop_session_cert() && ! wop_blocked( WC()->customer->get_billing_email() );
			if ( $exempt ) {
				WC()->customer->set_is_vat_exempt( true );
				WC()->session->set( 'wop_exempt', 1 );
			} elseif ( WC()->session->get( 'wop_exempt' ) ) {
				WC()->customer->set_is_vat_exempt( false );
				WC()->session->set( 'wop_exempt', null );
			}
		}
	},
	9999
);

/** Keep the wholesale mark when the cart is loaded again. */
add_filter(
	'woocommerce_get_cart_item_from_session',
	function ( $line, $values ) {
		if ( ! empty( $values['wop'] ) ) {
			$line['wop'] = 1;
		}
		return $line;
	},
	10,
	2
);

/** Retail coupons don't work on an order with wholesale items. */
add_filter(
	'woocommerce_coupon_is_valid',
	function ( $valid, $coupon, $discounts = null ) {
		if ( $discounts && $discounts->get_object() instanceof WC_Cart && wop_cart_lines() ) {
			throw new Exception( "Coupons can't be used on wholesale orders." );
		}
		return $valid;
	},
	10,
	3
);

/* ---------- stock: only when the shop makes wholesale orders to order ---------- */

add_filter(
	'woocommerce_product_is_in_stock',
	function ( $in_stock, $product ) {
		return $in_stock || ( wop_settings()['made_to_order'] && in_array( (int) $product->get_id(), wop_ids_in_cart(), true ) );
	},
	10,
	2
);
add_filter(
	'woocommerce_product_backorders_allowed',
	function ( $allowed, $product_id ) {
		return $allowed || ( wop_settings()['made_to_order'] && in_array( (int) $product_id, wop_ids_in_cart(), true ) );
	},
	10,
	2
);
add_filter(
	'woocommerce_order_item_quantity',
	function ( $qty, $order, $item ) {
		return is_object( $item ) && 'made' === $item->get_meta( '_wop' ) ? 0 : $qty;
	},
	10,
	3
);

/** Draft products on the wholesale page can be bought there, and have no page to link to from the cart. */
add_filter( 'woocommerce_is_purchasable', 'wop_purchasable', 10, 2 );
add_filter( 'woocommerce_variation_is_purchasable', 'wop_purchasable', 10, 2 );
function wop_purchasable( $ok, $product ) {
	return $ok || ( $product->exists() && '' !== $product->get_price( 'edit' ) && in_array( (int) $product->get_id(), wop_ids_in_cart(), true ) );
}
add_filter(
	'woocommerce_cart_item_permalink',
	function ( $link, $line ) {
		return ! empty( $line['wop'] ) && 'publish' !== get_post_status( (int) $line['product_id'] ) ? '' : $link;
	},
	10,
	2
);

/** "sets of 12 at ", "mixed sets of 12 at ", or nothing when it's sold one by one. */
function wop_set_text( $item ) {
	return $item['set'] > 1 ? ( $item['mix'] ? 'mixed sets of ' : 'sets of ' ) . $item['set'] . ' at ' : '';
}

/* ---------- what people see in the cart, checkout and emails ---------- */

add_filter(
	'woocommerce_get_item_data',
	function ( $data, $line ) {
		$item = ! empty( $line['wop'] ) ? wop_item( wop_line_id( $line ) ) : null;
		if ( $item ) {
			$data[] = array( 'key' => 'Wholesale', 'value' => wop_set_text( $item ) . wop_money( $item['price'] ) . ' each' );
		}
		return $data;
	},
	10,
	2
);
add_action(
	'woocommerce_checkout_create_order_line_item',
	function ( $item, $key, $values ) {
		if ( ! empty( $values['wop'] ) ) {
			$own = wop_item( wop_line_id( $values ) );
			$item->add_meta_data( 'Wholesale', $own && $own['set'] > 1 ? rtrim( wop_set_text( $own ), ' at' ) : 'yes', true );
			$item->add_meta_data( '_wop', wop_settings()['made_to_order'] ? 'made' : 'stock', true );
		}
	},
	10,
	3
);
foreach ( array( 'woocommerce_store_api_product_quantity_multiple_of', 'woocommerce_store_api_product_quantity_minimum' ) as $wop_hook ) {
	add_filter(
		$wop_hook,
		function ( $value, $product, $line = null ) {
			$item = is_array( $line ) && ! empty( $line['wop'] ) ? wop_item( wop_line_id( $line ) ) : null;
			return $item && ! $item['mix'] ? $item['set'] : $value;
		},
		10,
		3
	);
}

/** "Order again" on a past wholesale order keeps the wholesale price (today's price). */
add_filter(
	'woocommerce_order_again_cart_item_data',
	function ( $data, $item ) {
		$id = (int) ( $item->get_variation_id() ? $item->get_variation_id() : $item->get_product_id() );
		if ( $item->get_meta( '_wop' ) && wop_item( $id ) ) {
			$data['wop']             = 1;
			$GLOBALS['wop_adding'][] = $id;
			$GLOBALS['wop_adding'][] = (int) $item->get_product_id();
		}
		return $data;
	},
	10,
	2
);

/* ---------- the rules, checked again before payment ---------- */

function wop_cart_problems() {
	$lines = wop_cart_lines();
	$problems = array();
	foreach ( WC()->cart ? WC()->cart->get_cart() : array() as $line ) {
		if ( empty( $line['wop'] ) && 'only' === get_post_meta( $line['product_id'], '_wop_include', true ) ) {
			$problems[] = $line['data']->get_name() . ' is only sold wholesale. Please order it on the wholesale page.';
		}
	}
	if ( ! $lines ) {
		return $problems;
	}
	foreach ( $lines as $l ) {
		if ( ! empty( $l['gone'] ) ) {
			$problems[] = $l['name'] . ' isn\'t available wholesale any more. Please remove it from your cart.';
		}
	}
	if ( $problems ) {
		return $problems;
	}
	if ( '' === wop_business() ) {
		return array( 'Please add your business name on the wholesale page, then press Check out again.' );
	}
	$s        = wop_settings();
	$problems = array_merge( wop_problems( $lines, $s['min_sets'], $s['min_total'], 'wop_money' ), wop_stock_problems( $lines ) );
	if ( wop_session_cert() && wop_cart_has_retail() ) {
		$problems[] = 'Your resale certificate only covers wholesale items. Please order the other items in your cart separately.';
	}
	return $problems;
}
add_action(
	'woocommerce_check_cart_items',
	function () {
		foreach ( wop_cart_problems() as $problem ) {
			if ( ! wc_has_notice( $problem, 'error' ) ) {
				wc_add_notice( $problem, 'error' );
			}
		}
	}
);
add_action(
	'woocommerce_store_api_cart_errors',
	function ( $errors ) {
		foreach ( wop_cart_problems() as $i => $problem ) {
			$errors->add( 'wop_' . $i, $problem );
		}
	}
);

/* ---------- shipping ---------- */

/** WooCommerce remembers shipping prices until the package changes, so tell it about the things that change ours. */
add_filter(
	'woocommerce_cart_shipping_packages',
	function ( $packages ) {
		if ( wop_cart_lines() ) {
			foreach ( $packages as $i => $p ) {
				$packages[ $i ]['wop'] = array( WC()->customer && WC()->customer->get_is_vat_exempt() ? 1 : 0 );
			}
		}
		return $packages;
	}
);
add_filter(
	'woocommerce_package_rates',
	function ( $rates, $package = array() ) {
		$s     = wop_settings();
		$lines = wop_cart_lines();
		if ( 'sets' !== $s['shipping'] || ! $lines ) {
			return $rates;
		}
		$methods = array();
		foreach ( $rates as $id => $rate ) {
			$methods[ $id ] = $rate->get_method_id();
		}
		$pick = wop_pick_rates( $methods );
		$kept = array();
		foreach ( $pick['keep'] as $id ) {
			$kept[ $id ] = $rates[ $id ];
		}
		if ( '' !== $pick['priced'] ) {
			$cost   = wop_ship_cost( wop_boxes( $lines ), $s['ship_base'], $s['ship_per_set'] );
			$mixed  = wop_cart_has_retail();
			$cost  += $mixed ? (float) $kept[ $pick['priced'] ]->get_cost() : 0; // Retail items in the same cart still pay their own shipping.
			$exempt = WC()->customer && WC()->customer->get_is_vat_exempt();
			$rate   = $kept[ $pick['priced'] ];
			$rate->set_label( $mixed ? 'Shipping, wholesale included' : 'Wholesale shipping' );
			$rate->set_cost( $cost );
			$rate->set_taxes( $exempt || ! wc_tax_enabled() ? array() : WC_Tax::calc_shipping_tax( $cost, WC_Tax::get_shipping_tax_rates() ) );
		}
		return $kept;
	},
	100,
	2
);

/* ---------- accounts ---------- */

/** Shops can always make an account while they check out. When the owner wants one for every wholesale order, they have to. */
add_filter(
	'woocommerce_checkout_registration_enabled',
	function ( $on ) {
		return $on || (bool) wop_cart_lines();
	}
);
add_filter(
	'woocommerce_checkout_registration_required',
	function ( $required ) {
		return $required || ( ! is_user_logged_in() && 'required' === wop_settings()['accounts'] && wop_cart_lines() );
	}
);

/** Someone who has ordered wholesale gets a "Wholesale" link in My Account. */
add_filter(
	'woocommerce_account_menu_items',
	function ( $links ) {
		if ( 'publish' !== get_post_status( wop_settings()['page_id'] ) || ! get_user_meta( get_current_user_id(), '_wop_shop', true ) ) {
			return $links;
		}
		$at = array_search( 'orders', array_keys( $links ), true );
		$at = false === $at ? 0 : $at + 1;
		return array_slice( $links, 0, $at, true ) + array( 'wholesale-page' => 'Wholesale' ) + array_slice( $links, $at, null, true );
	}
);
add_filter(
	'woocommerce_get_endpoint_url',
	function ( $url, $endpoint ) {
		return 'wholesale-page' === $endpoint ? get_permalink( wop_settings()['page_id'] ) : $url;
	},
	10,
	2
);

/* ---------- the order ---------- */

/** At checkout, before payment: mark the order and tie the certificate to it. Runs again if a declined card is retried. */
function wop_order_placed( $order ) {
	$order = is_numeric( $order ) ? wc_get_order( $order ) : $order;
	if ( ! $order ) {
		return;
	}
	$wholesale = false;
	foreach ( $order->get_items() as $item ) {
		$wholesale = $wholesale || (bool) $item->get_meta( '_wop' );
	}
	if ( ! $wholesale ) {
		return;
	}
	$cert = wop_session_cert();
	if ( wop_is_kept( $cert ) ) {
		$order->update_meta_data( '_wop_cert_date', wop_kept_date( $cert ) );
		$cert = 'kept';
	} elseif ( $cert ) {
		$cert = wop_cert_rename( $cert, 'hold-' );
		WC()->session->set( 'wop_cert', $cert );
	}
	$order->update_meta_data( '_wop_order', 1 );
	$order->update_meta_data( '_wop_cert', $cert );
	$order->update_meta_data( '_wop_business', wop_business() );
	$order->update_meta_data( '_wop_po', wop_po() );
	if ( '' === (string) $order->get_billing_company() ) {
		$order->set_billing_company( wop_business() );
	}
	$order->save();
}
add_action( 'woocommerce_checkout_order_processed', 'wop_order_placed' );
add_action( 'woocommerce_store_api_checkout_order_processed', 'wop_order_placed' );

/** Once it's paid (or waiting for a bank transfer or check): note what happened with tax and email the certificate. */
function wop_order_confirmed( $order_id ) {
	$order = wc_get_order( $order_id );
	if ( ! $order || ! $order->get_meta( '_wop_order' ) || $order->get_meta( '_wop_noted' ) ) {
		return;
	}
	$cert   = (string) $order->get_meta( '_wop_cert' );
	$exempt = 'yes' === $order->get_meta( 'is_vat_exempt' );
	if ( ! $cert ) {
		$note = 'Wholesale order without a resale certificate, so your normal sales tax settings applied.';
	} elseif ( $exempt ) {
		$note = 'kept' === $cert ? 'Wholesale order with the resale certificate you got from this shop on ' . $order->get_meta( '_wop_cert_date' ) . ', so no sales tax was charged.' : 'Wholesale order with a resale certificate, so no sales tax was charged. Check the certificate before you ship.';
	} elseif ( wop_blocked( $order->get_billing_email() ) ) {
		$note = 'Wholesale order with a resale certificate, but you turned down an earlier certificate from this email, so your normal sales tax settings applied.';
	} else {
		$note = 'Wholesale order with a resale certificate, but sales tax was not taken off. Compare the certificate with the order before you ship.';
	}
	$order->update_meta_data( '_wop_noted', 1 );
	$order->save();
	if ( $order->get_customer_id() ) {
		update_user_meta( $order->get_customer_id(), '_wop_shop', 1 );
	}
	$order->add_order_note( $note );
	if ( $cert && 'kept' !== $cert ) {
		wop_cert_send( $order, $note );
	}
}
foreach ( array( 'processing', 'on-hold', 'completed' ) as $wop_status ) {
	add_action( 'woocommerce_order_status_' . $wop_status, 'wop_order_confirmed' );
}

/**
 * Some tax services (Stripe Tax is one) work an order's tax out again after payment, from the customer's account, and
 * lose the exemption. While an exempt wholesale order is being recalculated, its customer reads as exempt.
 */
$GLOBALS['wop_exempt_order'] = false;
function wop_exempt_open( $order ) {
	$order                       = is_numeric( $order ) ? wc_get_order( $order ) : $order;
	$GLOBALS['wop_exempt_order'] = $order instanceof WC_Order && $order->get_meta( '_wop_order' ) && 'yes' === $order->get_meta( 'is_vat_exempt' );
}
function wop_exempt_close() {
	$GLOBALS['wop_exempt_order'] = false;
}
add_action( 'woocommerce_order_status_changed', 'wop_exempt_open', -1000 );
add_action( 'woocommerce_order_status_changed', 'wop_exempt_close', PHP_INT_MAX );
add_action(
	'woocommerce_order_before_calculate_taxes',
	function ( $args, $order ) {
		wop_exempt_open( $order );
	},
	-1000,
	2
);
add_action( 'woocommerce_order_after_calculate_totals', 'wop_exempt_close', PHP_INT_MAX );
add_filter(
	'woocommerce_customer_get_is_vat_exempt',
	function ( $exempt ) {
		return $exempt || ! empty( $GLOBALS['wop_exempt_order'] );
	}
);
