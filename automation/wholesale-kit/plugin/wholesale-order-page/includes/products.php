<?php
/**
 * Which products are wholesale, and on what terms. Every answer can be set for the whole shop, a category or one
 * product, and the most specific one wins. A product's own answers are saved on the product:
 *   _wop_include  yes, no, only (hidden from the regular shop), or empty to follow the rules
 *   _wop_price    12.50 or 40% (off retail)     _wop_set  how many in a set     _wop_min  fewest pieces in an order
 *   _wop_mix      yes or no: options can be mixed in a set     _wop_addon  yes: doesn't count toward the order minimum
 * A size or color can have its own _wop_include (no) and _wop_price.
 */

defined( 'ABSPATH' ) || exit;

const WOP_META = array( '_wop_include', '_wop_price', '_wop_set', '_wop_min', '_wop_mix', '_wop_addon' );

/** Forget what was worked out in this request. Called after settings or products change. */
function wop_forget() {
	$GLOBALS['wop_memory'] = array( 'items' => array(), 'cats' => array(), 'all' => null );
}
wop_forget();

/** A product's categories and their parents, the most specific first. */
function wop_cat_path( $product_id ) {
	$cache = &$GLOBALS['wop_memory']['cats'];
	if ( ! isset( $cache[ $product_id ] ) ) {
		$depth = array();
		$terms = get_the_terms( $product_id, 'product_cat' );
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$up                    = get_ancestors( $t->term_id, 'product_cat', 'taxonomy' );
			$depth[ $t->term_id ] = count( $up );
			foreach ( $up as $i => $id ) {
				$depth[ $id ] = count( $up ) - 1 - $i;
			}
		}
		ksort( $depth );
		arsort( $depth );
		$cache[ $product_id ] = array_keys( $depth );
	}
	return $cache[ $product_id ];
}

/** The first category rule that answers $key for this product, as array( value, category id ), or null. */
function wop_cat_rule( $product_id, $key ) {
	$rules = wop_settings()['categories'];
	foreach ( $rules ? wop_cat_path( $product_id ) : array() as $cat ) {
		if ( ! empty( $rules[ $cat ][ $key ] ) ) {
			return array( $rules[ $cat ][ $key ], $cat );
		}
	}
	return null;
}

/** Is this product sold wholesale? $own is its own answer. */
function wop_included( $product_id, $own ) {
	if ( in_array( $own, array( 'yes', 'only' ), true ) ) {
		return true;
	}
	if ( 'no' === $own ) {
		return false;
	}
	$cat = wop_cat_rule( $product_id, 'include' );
	return $cat ? 'yes' === $cat[0] : 'all' === wop_settings()['include'];
}

/** The wholesale price of something with this retail price, or 0 when nobody has set one. */
function wop_price_of( $product, $parent ) {
	$retail = (float) $product->get_regular_price();
	$rule   = $parent ? wop_parse_price( $product->get_meta( '_wop_price' ) ) : null;
	$rule   = $rule ? $rule : wop_parse_price( ( $parent ? $parent : $product )->get_meta( '_wop_price' ) );
	if ( ! $rule ) {
		$cat  = wop_cat_rule( $parent ? $parent->get_id() : $product->get_id(), 'discount' );
		$off  = $cat ? $cat[0] : wop_settings()['discount'];
		$rule = array( null, (float) $off );
	}
	if ( null !== $rule[0] ) {
		return round( $rule[0], wc_get_price_decimals() );
	}
	return $rule[1] > 0 ? round( $retail * ( 1 - $rule[1] / 100 ), wc_get_price_decimals() ) : 0;
}

/**
 * Everything the order page and the cart need to know about one thing shops can buy (a product, or one size or color
 * of a product). A text instead means it can't be ordered wholesale, and says why ('' when it just isn't wholesale).
 */
function wop_look_up( $id ) {
	$cache = &$GLOBALS['wop_memory']['items'];
	if ( isset( $cache[ $id ] ) ) {
		return $cache[ $id ];
	}
	$cache[ $id ] = wop_work_out( $id );
	return $cache[ $id ];
}

function wop_item( $id ) {
	$item = wop_look_up( (int) $id );
	return is_array( $item ) ? $item : null;
}

function wop_work_out( $id ) {
	$product = wc_get_product( $id );
	if ( ! $product || ! $product->is_type( array( 'simple', 'variation' ) ) ) {
		return '';
	}
	$parent = $product->is_type( 'variation' ) ? wc_get_product( $product->get_parent_id() ) : null;
	$main   = $parent ? $parent : $product;
	$own    = $main->get_meta( '_wop_include' );
	if ( $product->is_type( 'variation' ) && ( ! $parent || 'publish' !== $product->get_status() || 'no' === $product->get_meta( '_wop_include' ) ) ) {
		return '';
	}
	if ( in_array( $main->get_status(), array( 'trash', 'auto-draft' ), true ) || ! wop_included( $main->get_id(), $own ) ) {
		return '';
	}
	if ( 'publish' !== $main->get_status() && ! in_array( $own, array( 'yes', 'only' ), true ) ) {
		return ''; // A rule never puts an unfinished product on the page. The owner can, by picking it.
	}
	$name = wp_strip_all_tags( $product->get_name() );
	if ( $main->is_sold_individually() ) {
		return $name . ' is set to "limit purchases to 1 item per order".';
	}
	if ( $parent && in_array( '', $product->get_variation_attributes(), true ) ) {
		return $name . ' has an option set to "Any". Give each option its own line on the product.';
	}
	$retail = (float) $product->get_regular_price();
	if ( ! $retail ) {
		return $name . ' has no retail price in WooCommerce.';
	}
	$price = wop_price_of( $product, $parent );
	if ( $price <= 0 ) {
		return $name . ' has no wholesale price, and no discount covers it.';
	}
	$s       = wop_settings();
	$main_id = $main->get_id();
	$cat_set = wop_cat_rule( $main_id, 'set' );
	$cat_min = wop_cat_rule( $main_id, 'min' );
	$cat_mix = wop_cat_rule( $main_id, 'mix' );
	$mix     = $main->get_meta( '_wop_mix' );
	$mix     = $mix ? $mix : ( $cat_mix ? $cat_mix[0] : ( $s['mix'] ? 'yes' : 'no' ) );
	$path    = wop_cat_path( $main_id );
	$term    = $cat_min ? get_term( $cat_min[1], 'product_cat' ) : null;
	return array(
		'name'       => $name,
		'price'      => $price,
		'set'        => max( 1, (int) ( $main->get_meta( '_wop_set' ) ?: ( $cat_set ? $cat_set[0] : $s['set_size'] ) ) ),
		'addon'      => 'yes' === $main->get_meta( '_wop_addon' ),
		'only'       => 'only' === $own,
		'mix'        => $parent && 'yes' === $mix,
		'min'        => (int) $main->get_meta( '_wop_min' ),
		'cat_min'    => $term instanceof WP_Term ? array( 'id' => $term->term_id, 'name' => wp_specialchars_decode( $term->name ), 'min' => (int) $cat_min[0] ) : null,
		'group'      => $main_id,
		'group_name' => wp_strip_all_tags( $main->get_name() ),
		'options'    => $parent ? $product->get_variation_attributes( false ) : array(),
		'cat'        => $path ? (int) end( $path ) : 0,
		'sub'        => count( $path ) > 1 ? (int) $path[ count( $path ) - 2 ] : 0,
		'image'      => (int) $main->get_image_id(),
		'code'       => (string) $main->get_sku(),
		'sold'       => (int) $main->get_total_sales(),
		'made'       => $main->get_date_created() ? $main->get_date_created()->getTimestamp() : 0,
		'weighs'     => (bool) $product->get_weight(),
		'retail'     => $retail,
		'sku'        => (string) $product->get_sku(),
		'barcode'    => method_exists( $product, 'get_global_unique_id' ) ? (string) $product->get_global_unique_id() : '',
		'stock_id'   => (int) $product->get_stock_managed_by_id(),
		'left'       => wop_available( $product ),
	);
}

/** How many shops can order now: null when there's no limit. Some can be kept back for the regular shop. */
function wop_available( $product ) {
	$s = wop_settings();
	if ( $s['made_to_order'] ) {
		return null;
	}
	if ( $product->managing_stock() ) {
		return $product->backorders_allowed() ? null : max( 0, (int) $product->get_stock_quantity() - (int) $s['keep_back'] );
	}
	return 'outofstock' === $product->get_stock_status() ? 0 : null;
}

/** What can't be filled from stock. Options that share one stock count are added up. */
function wop_stock_problems( array $lines ) {
	$want = array();
	foreach ( $lines as $l ) {
		if ( isset( $l['left'] ) ) {
			$id          = $l['stock_id'];
			$want[ $id ] = array( 'left' => $l['left'], 'qty' => ( $want[ $id ]['qty'] ?? 0 ) + $l['qty'], 'name' => isset( $want[ $id ] ) ? $l['group_name'] : $l['name'] );
		}
	}
	$problems = array();
	foreach ( $want as $w ) {
		if ( $w['qty'] > $w['left'] ) {
			$problems[] = $w['left'] ? sprintf( 'We only have %d of %s right now, so please pick fewer.', $w['left'], $w['name'] ) : $w['name'] . ' is out of stock right now. Please take it off your order.';
		}
	}
	return $problems;
}

/** Ids of the products the owner picked one by one. */
function wop_picked_ids( $values = array( 'yes', 'only' ) ) {
	return array_map( 'intval', get_posts( array( 'post_type' => 'product', 'post_status' => array( 'publish', 'draft', 'private', 'pending', 'future' ), 'numberposts' => -1, 'fields' => 'ids', 'meta_query' => array( array( 'key' => '_wop_include', 'value' => $values, 'compare' => 'IN' ) ) ) ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
}

/** Reads many products in a few queries instead of two or three for each one. */
function wop_read_ahead( array $ids ) {
	global $wpdb;
	foreach ( array_chunk( array_map( 'intval', $ids ), 500 ) as $some ) {
		_prime_post_caches( $some );
		if ( method_exists( 'WC_Data', 'prime_raw_meta_data_cache' ) ) {
			$meta = array_fill_keys( $some, array() );
			foreach ( $wpdb->get_results( "SELECT post_id, meta_id, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id IN (" . implode( ',', $some ) . ') ORDER BY meta_id' ) as $m ) { // phpcs:ignore WordPress.DB
				$meta[ (int) $m->post_id ][] = (object) array( 'meta_id' => $m->meta_id, 'meta_key' => $m->meta_key, 'meta_value' => $m->meta_value ); // phpcs:ignore WordPress.DB.SlowDBQuery
			}
			WC_Data::prime_raw_meta_data_cache( $meta, 'products' );
		}
	}
}

/** Everything on the wholesale page, in order: id => item. Add-ons come last. */
function wop_items() {
	$all = &$GLOBALS['wop_memory']['all'];
	if ( null !== $all ) {
		return $all;
	}
	// Working this out reads every size and color, so it's kept until a product or a setting changes (an hour at most).
	// Only the page uses it. The cart always looks up today's price and stock.
	$s     = wop_settings();
	$key   = md5( wp_json_encode( $s ) . WC_Cache_Helper::get_transient_version( 'product' ) . WOP_VERSION . filemtime( __FILE__ ) );
	$saved = get_transient( 'wop_items' );
	if ( is_array( $saved ) && $key === $saved['key'] ) {
		$all                         = $saved['items'];
		$GLOBALS['wop_cannot_order'] = $saved['cannot'];
		return $all;
	}
	$ids = wop_picked_ids();
	if ( 'all' === $s['include'] || in_array( 'yes', array_column( $s['categories'], 'include' ), true ) ) {
		$ids = array_merge( $ids, get_posts( array( 'post_type' => 'product', 'post_status' => 'publish', 'numberposts' => -1, 'fields' => 'ids' ) ) );
	}
	$items                       = array();
	$GLOBALS['wop_cannot_order'] = array();
	$ids                         = $ids ? get_posts( array( 'post_type' => 'product', 'post_status' => 'any', 'post__in' => array_unique( $ids ), 'numberposts' => -1, 'orderby' => array( 'menu_order' => 'ASC', 'title' => 'ASC' ), 'fields' => 'ids' ) ) : array();
	wop_read_ahead( $ids );
	$kids = array();
	foreach ( $ids as $id ) {
		$product = wc_get_product( $id );
		if ( $product && $product->is_type( 'variable' ) ) {
			$kids = array_merge( $kids, $product->get_children() );
		}
	}
	wop_read_ahead( $kids );
	foreach ( $ids as $id ) {
		$product = wc_get_product( $id );
		if ( ! $product || ! wop_included( $id, $product->get_meta( '_wop_include' ) ) ) {
			continue;
		}
		if ( ! $product->is_type( array( 'simple', 'variable' ) ) ) {
			$GLOBALS['wop_cannot_order'][] = wp_strip_all_tags( $product->get_name() ) . ' is a kind of product that can\'t be sold in sets.';
			continue;
		}
		$units = $product->is_type( 'variable' ) ? array_map( 'intval', $product->get_children() ) : array( (int) $id );
		foreach ( $units as $unit ) {
			$item = wop_look_up( $unit );
			if ( is_array( $item ) ) {
				$items[ $unit ] = $item;
			} elseif ( '' !== $item ) {
				$GLOBALS['wop_cannot_order'][] = $item;
			}
		}
	}
	$addon = function ( $i ) { return $i['addon']; };
	$all   = array_filter( $items, function ( $i ) { return ! $i['addon']; } ) + array_filter( $items, $addon );
	set_transient( 'wop_items', array( 'key' => $key, 'items' => $all, 'cannot' => $GLOBALS['wop_cannot_order'] ), HOUR_IN_SECONDS );
	return $all;
}

/** Saves one product's own wholesale answers. $row has any of include, price, set, min, mix, addon; the rest are cleared. */
function wop_save_product( $product, array $row ) {
	$was = $product->get_meta( '_wop_include' );
	foreach ( WOP_META as $key ) {
		$value = $row[ substr( $key, 5 ) ] ?? '';
		if ( '' === (string) $value ) {
			$product->delete_meta_data( $key );
		} else {
			$product->update_meta_data( $key, (string) $value );
		}
	}
	// "Wholesale only" also takes the product out of the regular shop and its search, and gives it back afterwards.
	if ( ! $product->is_type( 'variation' ) ) {
		$now = $row['include'] ?? '';
		if ( 'only' === $now && 'only' !== $was ) {
			$product->update_meta_data( '_wop_was_visible', $product->get_catalog_visibility() );
			$product->set_catalog_visibility( 'hidden' );
		} elseif ( 'only' === $was && 'only' !== $now ) {
			$product->set_catalog_visibility( $product->get_meta( '_wop_was_visible' ) ?: 'visible' );
			$product->delete_meta_data( '_wop_was_visible' );
		}
	}
}

/** Everything the shop sells, for Claude's file. Large shops are read in parts so the server doesn't run out of memory. */
function wop_catalog() {
	$out  = array();
	$page = 1;
	do {
		$found = wc_get_products( array( 'limit' => 200, 'page' => $page++, 'status' => array( 'publish', 'draft', 'private', 'pending' ), 'type' => array( 'simple', 'variable' ), 'orderby' => 'ID', 'order' => 'ASC' ) );
		$kids  = array();
		foreach ( $found as $p ) {
			$kids = $p->is_type( 'variable' ) ? array_merge( $kids, $p->get_children() ) : $kids;
		}
		wop_read_ahead( $kids );
		foreach ( $found as $p ) {
			$cats = array_map( function ( $id ) { $t = get_term( $id, 'product_cat' ); return $t instanceof WP_Term ? wp_specialchars_decode( $t->name ) : ''; }, wop_cat_path( $p->get_id() ) );
			foreach ( $p->is_type( 'variable' ) ? array_filter( array_map( 'wc_get_product', $p->get_children() ) ) : array( $p ) as $one ) {
				$out[] = array(
					'id'         => $one->get_id(),
					'product'    => $p->get_id(),
					'name'       => wp_strip_all_tags( $one->get_name() ),
					'sku'        => $one->get_sku(),
					'categories' => $cats,
					'retail'     => (float) $one->get_regular_price(),
					'weight'     => $one->get_weight(),
					'status'     => $p->get_status(),
					'stock'      => $one->managing_stock() ? $one->get_stock_quantity() : $one->get_stock_status(),
				);
			}
		}
	} while ( count( $found ) === 200 );
	usort( $out, function ( $a, $b ) { return strnatcasecmp( $a['name'], $b['name'] ); } );
	return $out;
}

/** A wholesale-only product has no page of its own in the regular shop. */
add_action(
	'template_redirect',
	function () {
		if ( is_singular( 'product' ) && ! is_preview() && 'only' === get_post_meta( get_the_ID(), '_wop_include', true ) ) {
			$page = wop_settings()['page_id'];
			wp_safe_redirect( $page && 'publish' === get_post_status( $page ) ? get_permalink( $page ) : wc_get_page_permalink( 'shop' ) );
			exit;
		}
	}
);
