<?php
/** The shop's own wholesale settings: saved in one option, loaded from the settings screen or from Claude's file. */

defined( 'ABSPATH' ) || exit;

function wop_defaults() {
	return array(
		'products'          => array(), // id => array( price, set, addon )
		'set_size'          => 12,
		'min_sets'          => 2,
		'min_total'         => 0,
		'max_sets'          => 50,
		'made_to_order'     => false,
		'piece'             => 'piece',
		'pieces'            => 'pieces',
		'lead_time'         => '',
		'shipping'          => 'store', // store = the shop's normal options; sets = ship_base + ship_per_set
		'ship_base'         => 0,
		'ship_per_set'      => 0,
		'certificate'       => true,
		'certificate_email' => '',
		'barcodes'          => '',      // yes, no, or '' to leave it off the page
		'intro'             => '',
		'notes'             => array(), // extra lines for "How it works": array( title, text )
		'accent'            => '',
		'accent_text'       => '',
		'page_id'           => 0,
	);
}

function wop_settings() {
	return array_merge( wop_defaults(), (array) get_option( 'wop_settings', array() ) );
}

function wop_cert_email() {
	$email = wop_settings()['certificate_email'];
	return $email ? $email : get_option( 'admin_email' );
}

/** Plain-text money in the shop's own currency format, e.g. $4.50. */
function wop_money( $amount ) {
	return html_entity_decode( wp_strip_all_tags( wc_price( $amount ) ), ENT_QUOTES, 'UTF-8' );
}

/** The products on the wholesale page that can be ordered now: id => array( name, price, set, addon, image, retail ). */
function wop_items() {
	static $cache = null;
	$s   = wop_settings();
	$key = md5( wp_json_encode( $s['products'] ) . (int) $s['set_size'] );
	if ( isset( $cache[ $key ] ) ) {
		return $cache[ $key ];
	}
	$items = array();
	foreach ( $s['products'] as $id => $p ) {
		$product = wc_get_product( $id );
		if ( ! $product || in_array( $product->get_status(), array( 'trash', 'auto-draft' ), true ) ) {
			continue;
		}
		$parent = $product->get_parent_id() ? wc_get_product( $product->get_parent_id() ) : null;
		if ( $product->get_parent_id() && ( ! $parent || 'trash' === $parent->get_status() ) ) {
			continue;
		}
		$items[ (int) $id ] = array(
			'name'   => wp_strip_all_tags( $product->get_name() ),
			'price'  => (float) $p['price'],
			'set'    => max( 1, (int) ( $p['set'] ?: $s['set_size'] ) ),
			'addon'  => ! empty( $p['addon'] ),
			'image'  => (int) $product->get_image_id(),
			'retail' => (float) $product->get_regular_price(),
		);
	}
	uasort(
		$items,
		function ( $a, $b ) {
			return $a['addon'] <=> $b['addon']; // Add-ons last, otherwise in the order they were saved.
		}
	);
	$cache = array( $key => $items );
	return $items;
}

/** Finds a product from Claude's file by id, SKU or exact name. Returns ids (a product with options gives every option). */
function wop_find_products( array $row ) {
	$ids = array();
	if ( ! empty( $row['id'] ) ) {
		$ids = array( (int) $row['id'] );
	} elseif ( ! empty( $row['sku'] ) ) {
		$ids = array( (int) wc_get_product_id_by_sku( (string) $row['sku'] ) );
	} elseif ( ! empty( $row['name'] ) ) {
		foreach ( wop_catalog() as $c ) {
			if ( 0 === strcasecmp( $c['name'], trim( (string) $row['name'] ) ) ) {
				$ids[] = $c['id'];
			}
		}
		if ( count( $ids ) > 1 ) {
			return 'More than one product is called "' . $row['name'] . '". Use its id instead.';
		}
	}
	$product = $ids ? wc_get_product( $ids[0] ) : null;
	if ( ! $product ) {
		return 'No product found for ' . wp_json_encode( array_intersect_key( $row, array_flip( array( 'id', 'sku', 'name' ) ) ) ) . '.';
	}
	return $product->is_type( 'variable' ) ? array_map( 'intval', $product->get_children() ) : array( $product->get_id() );
}

/** Every product (and every option of products with options) the shop has. */
function wop_catalog() {
	$out = array();
	foreach ( wc_get_products( array( 'limit' => 500, 'status' => array( 'publish', 'draft', 'private', 'pending' ), 'type' => array( 'simple', 'variable' ), 'orderby' => 'title', 'order' => 'ASC' ) ) as $p ) {
		foreach ( $p->is_type( 'variable' ) ? array_filter( array_map( 'wc_get_product', $p->get_children() ) ) : array( $p ) as $one ) {
			$out[] = array(
				'id'     => $one->get_id(),
				'name'   => wp_strip_all_tags( $one->get_name() ),
				'sku'    => $one->get_sku(),
				'retail' => (float) $one->get_regular_price(),
				'weight' => $one->get_weight(),
				'status' => $p->get_status(),
				'stock'  => $one->managing_stock() ? $one->get_stock_quantity() : $one->get_stock_status(),
			);
		}
	}
	return $out;
}

/**
 * Checks settings from the screen or from Claude's file. Returns array( 'settings' => clean, 'errors' => [...], 'notes' => [...] ).
 * Nothing is saved here, and any error means nothing should be.
 */
function wop_clean_settings( $in ) {
	$errors = array();
	$notes  = array();
	if ( ! is_array( $in ) ) {
		return array( 'settings' => wop_settings(), 'errors' => array( "That isn't a settings file. It should start with { and end with }." ), 'notes' => array() );
	}
	$s       = wop_settings();
	$unknown = array_diff( array_keys( $in ), array_keys( wop_defaults() ), array( '_note' ) );
	if ( $unknown ) {
		$errors[] = 'These settings don\'t exist: ' . implode( ', ', $unknown ) . '.';
	}
	$whole = array(
		'set_size' => array( 'How many come in a set', 1, 1000 ),
		'min_sets' => array( 'The minimum number of sets', 1, 1000 ),
		'max_sets' => array( 'The most sets of one product', 1, 10000 ),
	);
	foreach ( $whole as $k => $rule ) {
		if ( isset( $in[ $k ] ) ) {
			if ( ! is_numeric( $in[ $k ] ) || (int) $in[ $k ] != $in[ $k ] || $in[ $k ] < $rule[1] || $in[ $k ] > $rule[2] ) { // phpcs:ignore Universal.Operators.StrictComparisons
				$errors[] = $rule[0] . ' should be a whole number from ' . $rule[1] . ' to ' . $rule[2] . '.';
			} else {
				$s[ $k ] = (int) $in[ $k ];
			}
		}
	}
	foreach ( array( 'min_total' => 'The minimum order total', 'ship_base' => 'The shipping base price', 'ship_per_set' => 'The shipping price per set' ) as $k => $label ) {
		if ( isset( $in[ $k ] ) ) {
			$v = '' === $in[ $k ] ? 0 : $in[ $k ];
			if ( ! is_numeric( $v ) || $v < 0 ) {
				$errors[] = $label . ' should be a number, like 13 or 4.50.';
			} else {
				$s[ $k ] = round( (float) $v, 2 );
			}
		}
	}
	foreach ( array( 'made_to_order', 'certificate' ) as $k ) {
		if ( isset( $in[ $k ] ) ) {
			$s[ $k ] = filter_var( $in[ $k ], FILTER_VALIDATE_BOOLEAN );
		}
	}
	foreach ( array( 'piece', 'pieces', 'lead_time' ) as $k ) {
		if ( isset( $in[ $k ] ) && is_scalar( $in[ $k ] ) ) {
			$v       = sanitize_text_field( $in[ $k ] );
			$s[ $k ] = '' === $v ? wop_defaults()[ $k ] : $v;
		}
	}
	if ( isset( $in['intro'] ) && is_scalar( $in['intro'] ) ) {
		$s['intro'] = sanitize_textarea_field( $in['intro'] );
	}
	foreach ( array( 'shipping' => array( 'store', 'sets' ), 'barcodes' => array( 'yes', 'no', '' ) ) as $k => $ok ) {
		if ( isset( $in[ $k ] ) ) {
			if ( in_array( $in[ $k ], $ok, true ) ) {
				$s[ $k ] = $in[ $k ];
			} else {
				$errors[] = '"' . $k . '" should be one of: ' . implode( ', ', array_filter( $ok ) ) . '.';
			}
		}
	}
	if ( isset( $in['certificate_email'] ) ) {
		$email = sanitize_email( $in['certificate_email'] );
		if ( '' !== $in['certificate_email'] && ! is_email( $email ) ) {
			$errors[] = 'The email for certificates doesn\'t look right.';
		} else {
			$s['certificate_email'] = $email;
		}
	}
	foreach ( array( 'accent', 'accent_text' ) as $k ) {
		if ( isset( $in[ $k ] ) ) {
			$hex = sanitize_hex_color( $in[ $k ] );
			if ( '' !== $in[ $k ] && ! $hex ) {
				$errors[] = 'Colors should look like #1a2b3c.';
			} else {
				$s[ $k ] = (string) $hex;
			}
		}
	}
	if ( isset( $in['notes'] ) ) {
		$s['notes'] = array();
		foreach ( (array) $in['notes'] as $n ) {
			$title = sanitize_text_field( $n['title'] ?? '' );
			$text  = sanitize_text_field( $n['text'] ?? '' );
			if ( '' !== $title && '' !== $text ) {
				$s['notes'][] = array( 'title' => $title, 'text' => $text );
			}
		}
	}
	if ( ! empty( $in['page_id'] ) && 'page' === get_post_type( (int) $in['page_id'] ) ) {
		$s['page_id'] = (int) $in['page_id'];
	}
	if ( isset( $in['products'] ) ) {
		$s['products'] = array();
		foreach ( (array) $in['products'] as $row ) {
			$row   = (array) $row;
			$found = wop_find_products( $row );
			if ( is_string( $found ) ) {
				$errors[] = $found;
				continue;
			}
			$price = $row['price'] ?? '';
			$set   = $row['set'] ?? 0;
			foreach ( $found as $id ) {
				$product = wc_get_product( $id );
				$name    = $product ? wp_strip_all_tags( $product->get_name() ) : '#' . $id;
				if ( ! is_numeric( $price ) || $price <= 0 ) {
					$errors[] = $name . ' needs a wholesale price above 0.';
					continue;
				}
				if ( '' !== $set && ( ! is_numeric( $set ) || $set < 0 || (int) $set != $set ) ) { // phpcs:ignore Universal.Operators.StrictComparisons
					$errors[] = $name . ': the set size should be a whole number.';
					continue;
				}
				if ( ! $product || ! $product->is_type( array( 'simple', 'variation' ) ) ) {
					$errors[] = $name . ' can\'t be sold in sets. Only simple products and products with options work.';
					continue;
				}
				if ( $product->is_sold_individually() ) {
					$errors[] = $name . ' is set to "limit purchases to 1 item per order". Untick that on the product first.';
					continue;
				}
				if ( $product->is_type( 'variation' ) && in_array( '', $product->get_variation_attributes(), true ) ) {
					$errors[] = $name . ' has an option set to "Any". Give each option its own line on the product first.';
					continue;
				}
				$retail = (float) $product->get_regular_price();
				if ( ! $retail ) {
					$errors[] = $name . ' has no retail price in WooCommerce yet, so nobody can buy it. Add one first (a draft product stays hidden).';
					continue;
				}
				if ( $price >= $retail ) {
					$notes[] = $name . ': the wholesale price (' . wop_money( $price ) . ') isn\'t lower than retail (' . wop_money( $retail ) . ').';
				}
				$s['products'][ $id ] = array( 'price' => round( (float) $price, wc_get_price_decimals() ), 'set' => (int) $set, 'addon' => filter_var( $row['addon'] ?? false, FILTER_VALIDATE_BOOLEAN ) );
			}
		}
		if ( ! $errors && ! array_filter( $s['products'], function ( $p ) { return ! $p['addon']; } ) ) {
			$errors[] = 'Pick at least one product that isn\'t an add-on.';
		}
	}
	return array( 'settings' => $s, 'errors' => array_values( array_unique( $errors ) ), 'notes' => $notes );
}

/** Saves clean settings and forgets shipping prices worked out under the old ones. */
function wop_save_settings( array $s ) {
	update_option( 'wop_settings', $s );
	WC_Cache_Helper::get_transient_version( 'shipping', true );
}

/** What Claude needs to fill in the settings: the products, the shop's basics and what's saved now. No customer data. */
function wop_shop_details() {
	$zones = array();
	foreach ( WC_Shipping_Zones::get_zones() as $z ) {
		$zones[] = array( 'zone' => $z['zone_name'], 'methods' => array_values( array_map( function ( $m ) { return $m->get_title() . ' (' . $m->id . ( $m->is_enabled() ? '' : ', off' ) . ')'; }, $z['shipping_methods'] ) ) );
	}
	$now             = wop_settings();
	$now['products'] = array();
	foreach ( wop_settings()['products'] as $id => $p ) {
		$now['products'][] = array( 'id' => $id ) + $p;
	}
	return array(
		'_note'          => 'Made by the Wholesale Order Page plugin for Claude. Products and settings only, no customer details.',
		'shop'           => get_bloginfo( 'name' ),
		'web_address'    => home_url( '/' ),
		'currency'       => get_woocommerce_currency(),
		'weight_unit'    => get_option( 'woocommerce_weight_unit' ),
		'ships_from'     => get_option( 'woocommerce_default_country' ),
		'charges_tax'    => wc_tax_enabled(),
		'shipping_zones' => $zones,
		'products'       => wop_catalog(),
		'settings_now'   => $now,
	);
}
