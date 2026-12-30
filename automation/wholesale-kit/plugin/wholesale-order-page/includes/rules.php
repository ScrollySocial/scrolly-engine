<?php
/** The wholesale rules: sets, minimum, shipping. Plain functions with no WordPress in them, so they're easy to test. */

defined( 'ABSPATH' ) || exit;

/**
 * Reads the sets picked on the page.
 * $items is id => array( name, price, set, addon ). Returns array( 'sets' => id => sets, 'errors' => [...] ).
 */
function wop_read_sets( array $posted, array $items, $max_sets ) {
	$sets   = array();
	$errors = array();
	foreach ( $items as $id => $item ) {
		$raw = $posted[ $id ] ?? '';
		$raw = is_scalar( $raw ) ? trim( (string) $raw ) : 'x';
		$raw = '' === $raw ? '0' : $raw;
		$n   = ctype_digit( $raw ) && strlen( $raw ) < 6 ? (int) $raw : -1;
		if ( $n < 0 || $n > $max_sets ) {
			$errors[] = sprintf( 'Please pick a whole number of sets for %s, up to %d.', $item['name'], $max_sets );
			continue;
		}
		if ( $n > 0 ) {
			$sets[ $id ] = $n;
		}
	}
	return array( 'sets' => $sets, 'errors' => $errors );
}

/**
 * What's wrong with a wholesale order, checked on the page and again before payment.
 * $lines is a list of array( name, qty, price, set, addon ). $money formats an amount.
 */
function wop_problems( array $lines, $min_sets, $min_total, $money ) {
	$problems = array();
	$sets     = 0;
	$total    = 0;
	foreach ( $lines as $l ) {
		$set = max( 1, (int) $l['set'] );
		if ( $l['qty'] % $set ) {
			$down       = max( $set, intdiv( $l['qty'], $set ) * $set );
			$up         = ( intdiv( $l['qty'], $set ) + 1 ) * $set;
			$problems[] = sprintf( '%s comes in sets of %d. Please change it to %s.', $l['name'], $set, $down === $up ? $up : $down . ' or ' . $up );
		}
		if ( empty( $l['addon'] ) ) {
			$sets += intdiv( $l['qty'], $set );
		}
		$total += $l['qty'] * $l['price'];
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
