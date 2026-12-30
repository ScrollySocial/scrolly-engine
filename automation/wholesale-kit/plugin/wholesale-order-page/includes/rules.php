<?php
/** The wholesale rules: sets, minimums, shipping. Plain functions with no WordPress in them, so they're easy to test. */

defined( 'ABSPATH' ) || exit;

/** Reads a price typed as "12.50" or "40%". Returns array( price|null, percent|null ), or null when it isn't one. */
function wop_parse_price( $text ) {
	$text = trim( (string) $text );
	if ( preg_match( '/^(\d+(?:\.\d+)?)\s*%$/', $text, $m ) ) {
		return $m[1] > 0 && $m[1] < 100 ? array( null, (float) $m[1] ) : null;
	}
	return preg_match( '/^\d*\.?\d+$/', $text ) && $text > 0 ? array( (float) $text, null ) : null;
}

/** Shops pick sets, except when a product's options can be mixed in a set: then they pick single pieces. */
function wop_qty( array $item, $n ) {
	return ! empty( $item['mix'] ) ? $n : $n * $item['set'];
}

/** Checks the numbers typed on the page. $items is id => item. Returns array( 'picked' => id => number, 'errors' => [...] ). */
function wop_read_picks( array $posted, array $items, $max_sets ) {
	$picked = array();
	$errors = array();
	foreach ( $items as $id => $item ) {
		$raw = $posted[ $id ] ?? '';
		$raw = is_scalar( $raw ) ? trim( (string) $raw ) : 'x';
		$raw = '' === $raw ? '0' : $raw;
		$max = ! empty( $item['mix'] ) ? $max_sets * $item['set'] : $max_sets;
		$n   = ctype_digit( $raw ) && strlen( $raw ) < 8 ? (int) $raw : -1;
		if ( $n < 0 || $n > $max ) {
			$errors[] = sprintf( 'Please pick a whole number of %s for %s, up to %d.', empty( $item['mix'] ) ? 'sets' : 'pieces', $item['name'], $max );
			continue;
		}
		if ( $n > 0 ) {
			$picked[ $id ] = $n;
		}
	}
	return array( 'picked' => $picked, 'errors' => $errors );
}

/** Adds up lines by product, so sizes and colors of one product count together. */
function wop_groups( array $lines ) {
	$groups = array();
	foreach ( $lines as $i => $l ) {
		$key = $l['group'] ?? 'line-' . $i;
		$set = max( 1, (int) $l['set'] );
		if ( ! isset( $groups[ $key ] ) ) {
			$groups[ $key ] = array( 'name' => $l['group_name'] ?? $l['name'], 'set' => $set, 'mix' => ! empty( $l['mix'] ), 'min' => (int) ( $l['min'] ?? 0 ), 'addon' => ! empty( $l['addon'] ), 'qty' => 0, 'sets' => 0, 'boxes' => 0 );
		}
		$groups[ $key ]['qty'] += $l['qty'];
		if ( empty( $l['mix'] ) ) {
			$groups[ $key ]['sets']  += intdiv( $l['qty'], $set );
			$groups[ $key ]['boxes'] += (int) ceil( $l['qty'] / $set );
		}
	}
	foreach ( $groups as $key => $g ) {
		if ( $g['mix'] ) {
			$groups[ $key ]['sets']  = intdiv( $g['qty'], $g['set'] );
			$groups[ $key ]['boxes'] = (int) ceil( $g['qty'] / $g['set'] );
		}
	}
	return $groups;
}

/** How many sets are shipped, add-ons included. */
function wop_boxes( array $lines ) {
	return array_sum( array_column( wop_groups( $lines ), 'boxes' ) );
}

/**
 * What's wrong with a wholesale order, checked on the page and again before payment.
 * $lines is a list of array( name, qty, price, set, addon ) and, when they apply, group, group_name, mix, min and
 * cat_min = array( id, name, min ). $money formats an amount.
 */
function wop_problems( array $lines, $min_sets, $min_total, $money ) {
	$problems = array();
	$total    = 0;
	$cats     = array();
	foreach ( $lines as $l ) {
		$set = max( 1, (int) $l['set'] );
		if ( empty( $l['mix'] ) && $l['qty'] % $set ) {
			$down       = max( $set, intdiv( $l['qty'], $set ) * $set );
			$up         = ( intdiv( $l['qty'], $set ) + 1 ) * $set;
			$problems[] = sprintf( '%s comes in sets of %d. Please change it to %s.', $l['name'], $set, $down === $up ? $up : $down . ' or ' . $up );
		}
		$total += $l['qty'] * $l['price'];
		if ( ! empty( $l['cat_min'] ) ) {
			$c                       = $l['cat_min'];
			$cats[ $c['id'] ]        = $cats[ $c['id'] ] ?? $c + array( 'qty' => 0 );
			$cats[ $c['id'] ]['qty'] += $l['qty'];
		}
	}
	$sets = 0;
	foreach ( wop_groups( $lines ) as $g ) {
		$sets += $g['addon'] ? 0 : $g['sets'];
		if ( $g['mix'] && $g['qty'] % $g['set'] ) {
			$problems[] = sprintf( '%s comes in sets of %d, and you can mix the options. You picked %d, so please add %d more.', $g['name'], $g['set'], $g['qty'], $g['set'] - $g['qty'] % $g['set'] );
		}
		if ( $g['qty'] < $g['min'] ) {
			$problems[] = sprintf( 'The minimum for %s is %d. You picked %d.', $g['name'], $g['min'], $g['qty'] );
		}
	}
	foreach ( $cats as $c ) {
		if ( $c['qty'] < $c['min'] ) {
			$problems[] = sprintf( 'The minimum for %s is %d. You picked %d.', $c['name'], $c['min'], $c['qty'] );
		}
	}
	if ( $sets < $min_sets ) {
		$short      = $min_sets - $sets;
		$problems[] = sprintf( 'The wholesale minimum is %d %s. Please add %d more.', $min_sets, 1 === $min_sets ? 'set' : 'sets', $short );
	}
	if ( $min_total > 0 && round( $total, 2 ) < $min_total ) {
		$problems[] = sprintf( 'The wholesale minimum is %s before shipping. Your order is %s.', $money( $min_total ), $money( $total ) );
	}
	return $problems;
}

/** Shipping priced by the set: a box price plus a price for each set, add-ons included. */
function wop_ship_cost( $sets, $base, $per_set ) {
	return $sets > 0 ? $base + $sets * $per_set : 0;
}

/**
 * Which shipping options a wholesale order sees when it's priced by the set: one delivery option at that
 * price, plus any pickup options. $methods is rate id => method id.
 */
function wop_pick_rates( array $methods ) {
	$pickup = array();
	$other  = array();
	foreach ( $methods as $id => $method ) {
		if ( in_array( $method, array( 'local_pickup', 'pickup_location' ), true ) ) {
			$pickup[] = $id;
		} else {
			$other[] = $id;
		}
	}
	return array( 'priced' => $other[0] ?? '', 'keep' => array_merge( array_slice( $other, 0, 1 ), $pickup ) );
}

/** What a file really is, from its first bytes (not its name). '' if it's not a PDF or a photo. */
function wop_file_type( $head ) {
	if ( 0 === strpos( $head, '%PDF-' ) ) {
		return 'pdf';
	}
	if ( 0 === strpos( $head, "\xFF\xD8\xFF" ) ) {
		return 'jpg';
	}
	if ( 0 === strpos( $head, "\x89PNG\r\n\x1A\n" ) ) {
		return 'png';
	}
	if ( 0 === strpos( $head, 'RIFF' ) && 'WEBP' === substr( $head, 8, 4 ) ) {
		return 'webp';
	}
	if ( 'ftyp' === substr( $head, 4, 4 ) && in_array( substr( $head, 8, 4 ), array( 'heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1', 'heif' ), true ) ) {
		return 'heic';
	}
	return '';
}
