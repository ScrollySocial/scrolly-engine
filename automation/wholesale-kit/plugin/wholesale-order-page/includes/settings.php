<?php
/** The shop's own wholesale settings: saved in one option, loaded from the settings screen or from Claude's file. */

defined( 'ABSPATH' ) || exit;

function wop_defaults() {
	return array(
		'include'           => 'chosen', // chosen = only products picked one by one (or by category); all = everything in the shop
		'discount'          => 0,        // percent off retail, for products without a price of their own
		'categories'        => array(),  // category id => any of include (yes, no), discount, set, min (pieces), mix (yes, no)
		'mix'               => false,    // sizes and colors can be mixed in a set
		'set_size'          => 12,
		'min_sets'          => 2,
		'min_total'         => 0,
		'max_sets'          => 50,
		'made_to_order'     => false,
		'keep_back'         => 0,       // pieces of each product kept for the regular shop
		'accounts'          => 'optional', // optional or required, at checkout
		'piece'             => 'piece',
		'pieces'            => 'pieces',
		'lead_time'         => '',
		'shipping'          => 'store', // store = the shop's normal options; sets = ship_base + ship_per_set
		'ship_base'         => 0,
		'ship_per_set'      => 0,
		'certificate'       => true,
		'certificate_email' => '',
		'certificate_keep'  => 0,       // months a shop's certificate is kept for its next orders: 0, 12, 24 or 36
		'barcodes'          => '',      // yes, no, or '' to leave it off the page
		'intro'             => '',
		'notes'             => array(), // extra lines for "How it works": array( title, text )
		'view'              => 'photos', // photos or list: how the products show first. Shops can switch.
		'highlights'        => true,    // Bestsellers and New at the top of a long list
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

/** Finds a product from Claude's file by id, SKU or exact name. Returns ids (a product with options gives every option). */
function wop_find_products( array $row ) {
	$ids = array();
	if ( ! empty( $row['id'] ) ) {
		$ids = array( (int) $row['id'] );
	} elseif ( ! empty( $row['sku'] ) ) {
		$ids = array( (int) wc_get_product_id_by_sku( (string) $row['sku'] ) );
	} elseif ( ! empty( $row['name'] ) ) {
		global $wpdb;
		$ids = array_map( 'intval', $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type IN ('product','product_variation') AND post_status NOT IN ('trash','auto-draft') AND LOWER(post_title) = LOWER(%s)", trim( (string) $row['name'] ) ) ) ); // phpcs:ignore WordPress.DB
		if ( count( $ids ) > 1 ) {
			return 'More than one product is called "' . $row['name'] . '". Use its id instead.';
		}
	}
	$product = $ids ? wc_get_product( $ids[0] ) : null;
	if ( ! $product ) {
		return 'No product found for ' . wp_json_encode( array_intersect_key( $row, array_flip( array( 'id', 'sku', 'name' ) ) ) ) . '.';
	}
	return array( $product->get_id() );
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
	$unknown = array_diff( array_keys( $in ), array_keys( wop_defaults() ), array( '_note', 'products' ) );
	if ( $unknown ) {
		$errors[] = 'These settings don\'t exist: ' . implode( ', ', $unknown ) . '.';
	}
	$whole = array(
		'keep_back' => array( 'How many to keep for your regular shop', 0, 100000 ),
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
	foreach ( array( 'min_total' => 'The minimum order total', 'ship_base' => 'The shipping base price', 'ship_per_set' => 'The shipping price per set', 'discount' => 'The discount' ) as $k => $label ) {
		if ( isset( $in[ $k ] ) ) {
			$v = '' === $in[ $k ] ? 0 : $in[ $k ];
			if ( ! is_numeric( $v ) || $v < 0 ) {
				$errors[] = $label . ' should be a number, like 13 or 4.50.';
			} else {
				$s[ $k ] = round( (float) $v, 2 );
			}
		}
	}
	if ( $s['discount'] >= 100 ) {
		$errors[] = 'The discount should be less than 100 percent.';
	}
	if ( isset( $in['certificate_keep'] ) ) {
		if ( in_array( (string) $in['certificate_keep'], array( '0', '12', '24', '36' ), true ) ) {
			$s['certificate_keep'] = (int) $in['certificate_keep'];
		} else {
			$errors[] = '"certificate_keep" should be 0, 12, 24 or 36 months.';
		}
	}
	foreach ( array( 'made_to_order', 'certificate', 'mix', 'highlights' ) as $k ) {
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
	foreach ( array( 'include' => array( 'chosen', 'all' ), 'accounts' => array( 'optional', 'required' ), 'view' => array( 'photos', 'list' ), 'shipping' => array( 'store', 'sets' ), 'barcodes' => array( 'yes', 'no', '' ) ) as $k => $ok ) {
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
	if ( isset( $in['categories'] ) ) {
		$s['categories'] = array();
		foreach ( (array) $in['categories'] as $row ) {
			$row  = (array) $row;
			$term = null;
			if ( ! empty( $row['id'] ) ) {
				$term = get_term( (int) $row['id'], 'product_cat' );
			} elseif ( ! empty( $row['name'] ) ) {
				$found = get_terms( array( 'taxonomy' => 'product_cat', 'name' => (string) $row['name'], 'hide_empty' => false ) );
				if ( is_array( $found ) && count( $found ) > 1 ) {
					$errors[] = 'More than one category is called "' . $row['name'] . '". Use its id instead.';
					continue;
				}
				$term = is_array( $found ) && $found ? $found[0] : null;
			}
			if ( ! $term instanceof WP_Term ) {
				$errors[] = 'No category found for ' . wp_json_encode( array_intersect_key( $row, array_flip( array( 'id', 'name' ) ) ) ) . '.';
				continue;
			}
			$clean = wop_clean_row( $row, wp_specialchars_decode( $term->name ), array( 'yes', 'no' ), $errors );
			$off   = str_replace( '%', '', (string) ( $row['discount'] ?? '' ) );
			if ( '' !== $off && ( ! is_numeric( $off ) || $off < 0 || $off >= 100 ) ) {
				$errors[] = $term->name . ': the discount should be a percent from 0 to 99.';
			} elseif ( $off > 0 ) {
				$clean['discount'] = (float) $off;
			}
			if ( $clean ) {
				$s['categories'][ $term->term_id ] = $clean;
			}
		}
	}
	$products = null;
	if ( isset( $in['products'] ) ) {
		$products = array();
		foreach ( (array) $in['products'] as $row ) {
			$row   = (array) $row;
			$found = wop_find_products( $row );
			if ( is_string( $found ) ) {
				$errors[] = $found;
				continue;
			}
			$product = wc_get_product( $found[0] );
			$name    = wp_strip_all_tags( $product->get_name() );
			$one     = $product->is_type( 'variation' );
			if ( ! $product->is_type( array( 'simple', 'variable', 'variation' ) ) ) {
				$errors[] = $name . ' can\'t be sold in sets. Only simple products and products with options work.';
				continue;
			}
			$clean = wop_clean_row( $row, $name, array( 'yes', 'no', 'only' ), $errors );
			if ( isset( $row['price'] ) && '' !== (string) $row['price'] ) {
				if ( ! wop_parse_price( $row['price'] ) ) {
					$errors[] = $name . ' needs a wholesale price above 0, like 12.50 or 40%.';
				} else {
					$clean['price'] = trim( (string) $row['price'] );
				}
			}
			if ( $one ) { // One size or color: only its price, and whether it's left out.
				$clean = array_intersect_key( $clean, array( 'price' => 1 ) ) + ( 'no' === ( $clean['include'] ?? '' ) ? array( 'include' => 'no' ) : array() );
				$up    = $product->get_parent_id();
				if ( empty( $clean['include'] ) && ! isset( $products[ $up ] ) ) {
					$products[ $up ] = array( 'include' => 'yes' );
				}
			} else {
				$clean['include'] = $clean['include'] ?? 'yes';
				if ( filter_var( $row['addon'] ?? false, FILTER_VALIDATE_BOOLEAN ) ) {
					$clean['addon'] = 'yes';
				}
			}
			$products[ $product->get_id() ] = $clean;
		}
	}
	return array( 'settings' => $s, 'products' => $products, 'errors' => array_values( array_unique( $errors ) ), 'notes' => $notes );
}

/** The answers a category and a product share: include, set, min, mix. Adds what's wrong to $errors. */
function wop_clean_row( array $row, $name, array $include, array &$errors ) {
	$clean = array();
	foreach ( array( 'include' => $include, 'mix' => array( 'yes', 'no' ) ) as $k => $ok ) {
		$v = $row[ $k ] ?? '';
		$v = is_bool( $v ) ? ( $v ? 'yes' : 'no' ) : (string) $v;
		if ( '' !== $v && ! in_array( $v, $ok, true ) ) {
			$errors[] = $name . ': "' . $k . '" should be one of: ' . implode( ', ', $ok ) . '.';
		} elseif ( '' !== $v ) {
			$clean[ $k ] = $v;
		}
	}
	foreach ( array( 'set' => 'the set size', 'min' => 'the minimum' ) as $k => $label ) {
		$v = $row[ $k ] ?? '';
		if ( '' !== $v && ( ! is_numeric( $v ) || $v < 0 || (int) $v != $v ) ) { // phpcs:ignore Universal.Operators.StrictComparisons
			$errors[] = $name . ': ' . $label . ' should be a whole number.';
		} elseif ( $v > 0 ) {
			$clean[ $k ] = (int) $v;
		}
	}
	return $clean;
}

/**
 * Saves clean settings and forgets shipping prices worked out under the old ones. $products is id => own answers: it
 * replaces every product's answers, so a product that isn't listed goes back to following the rules.
 */
function wop_save_settings( array $s, $products = null ) {
	update_option( 'wop_settings', array_intersect_key( $s, wop_defaults() ) );
	if ( is_array( $products ) ) {
		foreach ( array_unique( array_merge( array_keys( $products ), wop_ids_with_answers() ) ) as $id ) {
			$product = wc_get_product( $id );
			if ( $product ) {
				wop_save_product( $product, $products[ $id ] ?? array() );
				$product->save();
			}
		}
	}
	wop_forget();
	WC_Cache_Helper::get_transient_version( 'shipping', true );
}

/** Products, sizes and colors with any wholesale answer of their own. */
function wop_ids_with_answers() {
	global $wpdb; // One plain lookup: a WordPress query for "any of these six" takes minutes on a shop with many products.
	return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT m.post_id FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE p.post_type IN ('product','product_variation') AND p.post_status <> 'trash' AND m.meta_key IN (%s,%s,%s,%s,%s,%s)", WOP_META ) ) ); // phpcs:ignore WordPress.DB
}

/** What Claude needs to fill in the settings: the products, the shop's basics and what's saved now. No customer data. */
function wop_shop_details() {
	$zones = array();
	foreach ( WC_Shipping_Zones::get_zones() as $z ) {
		$zones[] = array( 'zone' => $z['zone_name'], 'methods' => array_values( array_map( function ( $m ) { return $m->get_title() . ' (' . $m->id . ( $m->is_enabled() ? '' : ', off' ) . ')'; }, $z['shipping_methods'] ) ) );
	}
	$now  = wop_settings();
	$cats = array();
	foreach ( get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false ) ) as $t ) {
		$cats[] = array( 'id' => $t->term_id, 'name' => wp_specialchars_decode( $t->name ), 'inside' => $t->parent, 'products' => $t->count );
	}
	$rules = array();
	foreach ( $now['categories'] as $id => $rule ) {
		$rules[] = array( 'id' => $id ) + $rule;
	}
	$now['categories'] = $rules;
	$now['products']   = array();
	foreach ( wop_ids_with_answers() as $id ) {
		$row = array( 'id' => $id );
		foreach ( WOP_META as $key ) {
			$v = get_post_meta( $id, $key, true );
			if ( '' !== $v ) {
				$row[ substr( $key, 5 ) ] = in_array( $key, array( '_wop_set', '_wop_min' ), true ) ? (int) $v : $v;
			}
		}
		$now['products'][] = $row;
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
		'categories'     => $cats,
		'products'       => wop_catalog(),
		'settings_now'   => $now,
	);
}
