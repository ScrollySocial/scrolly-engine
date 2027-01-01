<?php
/** Changing many products at once: WooCommerce's own bulk edit, and a spreadsheet to download, change and upload. */

defined( 'ABSPATH' ) || exit;

/** A product's own wholesale answers as they're saved now: include, price, set, min, mix, addon ('' when it has none). */
function wop_own_answers( $product ) {
	$row = array();
	foreach ( WOP_META as $key ) {
		$row[ substr( $key, 5 ) ] = (string) $product->get_meta( $key );
	}
	return $row;
}

/** "$12.50", "12,50" or "40 %" as 12.5 or 40%. null when it isn't a price. */
function wop_read_price( $typed ) {
	$typed   = trim( (string) $typed );
	$percent = '%' === substr( $typed, -1 );
	$number  = wc_format_decimal( trim( str_replace( html_entity_decode( get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8' ), '', rtrim( $typed, '% ' ) ) ) );
	$clean   = $number . ( $percent ? '%' : '' );
	return wop_parse_price( $clean ) ? $clean : null;
}

/* ---------- bulk edit in the products list ---------- */

add_action(
	'woocommerce_product_bulk_edit_end',
	function () {
		$pick = function ( $key, $label, $options ) {
			echo '<label><span class="title">' . esc_html( $label ) . '</span><span class="input-text-wrap"><select name="_wop_bulk[' . esc_attr( $key ) . ']"><option value="">' . esc_html( '— No change —' ) . '</option>';
			foreach ( $options as $value => $name ) {
				echo '<option value="' . esc_attr( $value ) . '">' . esc_html( $name ) . '</option>';
			}
			echo '</select></span></label>';
		};
		$type = function ( $key, $label, $hint ) {
			echo '<label><span class="title">' . esc_html( $label ) . '</span><span class="input-text-wrap"><input type="text" name="_wop_bulk[' . esc_attr( $key ) . ']" placeholder="' . esc_attr( $hint ) . '"></span></label>';
		};
		echo '<div class="wop-bulk" style="clear:both"><h4>Wholesale</h4>';
		$pick( 'include', 'Sell it', array( 'yes' => 'Yes', 'only' => 'Wholesale only', 'no' => 'No', 'rule' => 'Follow my wholesale rules' ) );
		$type( 'price', 'Price', '12.50 or 40%. No change if empty' );
		$type( 'set', 'In a set', 'No change if empty' );
		$type( 'min', 'Minimum', 'No change if empty' );
		$pick( 'mix', 'Mix options', array( 'yes' => 'Yes', 'no' => 'No', 'rule' => 'Follow my wholesale rules' ) );
		echo '<p class="description">Type <strong>rule</strong> in a box to go back to your wholesale rules.</p></div>';
	}
);
add_action(
	'woocommerce_product_bulk_edit_save',
	function ( $product ) {
		$in = (array) wp_unslash( $_REQUEST['_wop_bulk'] ?? array() ); // phpcs:ignore WordPress.Security -- WooCommerce has checked the nonce; each value is checked below.
		$in = array_filter( array_map( function ( $v ) { return is_scalar( $v ) ? strtolower( trim( (string) $v ) ) : ''; }, $in ), 'strlen' );
		if ( ! $in || ! $product->is_type( array( 'simple', 'variable' ) ) ) {
			return;
		}
		static $told = array();
		$was = wop_own_answers( $product );
		$row = $was;
		foreach ( array_intersect_key( $in, array( 'include' => 1, 'price' => 1, 'set' => 1, 'min' => 1, 'mix' => 1 ) ) as $key => $typed ) {
			$r = wop_read_cell( $key, 'rule' === $typed ? '' : $typed );
			if ( null !== $r[0] ) {
				$row[ $key ] = $r[0];
			} elseif ( empty( $told[ $key ] ) ) {
				$told[ $key ] = true;
				WC_Admin_Meta_Boxes::add_error( 'Wholesale wasn\'t changed: ' . $r[1] );
			}
		}
		if ( $row !== $was ) {
			wop_save_product( $product, $row );
			$product->save();
			wop_forget();
		}
	}
);

/* ---------- the spreadsheet ---------- */

const WOP_SHEET = array(
	'id'      => 'ID',
	'name'    => 'Product',
	'sku'     => 'Item number',
	'retail'  => 'Retail price',
	'now'     => 'Shops pay now',
	'include' => 'Sell wholesale',
	'price'   => 'Wholesale price',
	'set'     => 'In a set',
	'min'     => 'Minimum',
	'mix'     => 'Mix options',
	'addon'   => 'Add-on',
);

/** Reads one answer. Returns array( clean value, '' ), or array( null, what's wrong ). An empty cell is an answer: follow the rules. */
function wop_read_cell( $key, $typed ) {
	$typed = trim( (string) $typed );
	if ( '' === $typed ) {
		return array( '', '' );
	}
	$low = strtolower( $typed );
	if ( 'price' === $key ) {
		$price = wop_read_price( $typed );
		return array( $price, null === $price ? '"' . $typed . '" isn\'t a wholesale price. Use one like 12.50 or 40%.' : '' );
	}
	if ( 'set' === $key || 'min' === $key ) {
		$ok = is_numeric( $typed ) && (int) $typed == $typed && $typed >= ( 'set' === $key ? 1 : 0 ) && $typed <= 100000; // phpcs:ignore Universal.Operators.StrictComparisons
		return $ok ? array( (int) $typed > 0 ? (string) (int) $typed : '', '' ) : array( null, '"' . $typed . '" should be a whole number (' . WOP_SHEET[ $key ] . ').' );
	}
	if ( 'addon' === $key && 'no' === $low ) {
		return array( '', '' );
	}
	$low = 'wholesale only' === $low ? 'only' : $low;
	$ok  = array( 'include' => array( 'yes', 'no', 'only' ), 'mix' => array( 'yes', 'no' ), 'addon' => array( 'yes' ) )[ $key ];
	return in_array( $low, $ok, true ) ? array( $low, '' ) : array( null, '"' . $typed . '" should be ' . ( 'include' === $key ? 'yes, no or only' : 'yes or no' ) . ' (' . WOP_SHEET[ $key ] . ').' );
}

/** Sends the spreadsheet: a line for each product, and under it a line for each size or color. */
function wop_sheet_download() {
	nocache_headers();
	header( 'Content-Type: text/csv; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename="wholesale-products.csv"' );
	$out  = fopen( 'php://output', 'w' );
	$safe = function ( $v ) { // A name that starts like a formula would run as one in Excel.
		$v = wp_strip_all_tags( (string) $v );
		return preg_match( '/^[=+\-@\t\r]/', $v ) ? "'" . $v : $v;
	};
	$put  = function ( $p, $now ) use ( $out, $safe ) {
		$own = wop_own_answers( $p );
		fputcsv( $out, array_merge( array( $p->get_id(), $safe( $p->get_name() ), $safe( $p->get_sku( 'edit' ) ), $p->is_type( 'variable' ) ? '' : $p->get_regular_price(), $now ), array_values( array_replace( array_fill_keys( array( 'include', 'price', 'set', 'min', 'mix', 'addon' ), '' ), $own ) ) ), ',', '"', '' );
	};
	fwrite( $out, "\xEF\xBB\xBF" ); // So Excel reads accents.
	fputcsv( $out, array_values( WOP_SHEET ), ',', '"', '' );
	$ids = get_posts( array( 'post_type' => 'product', 'post_status' => array( 'publish', 'draft', 'private', 'pending', 'future' ), 'numberposts' => -1, 'fields' => 'ids', 'orderby' => array( 'title' => 'ASC', 'ID' => 'ASC' ) ) );
	foreach ( array_chunk( $ids, 200 ) as $some ) {
		wop_read_ahead( $some );
		$products = array_filter( array_map( 'wc_get_product', $some ), function ( $p ) { return $p && $p->is_type( array( 'simple', 'variable' ) ); } );
		$kids     = array();
		foreach ( $products as $p ) {
			$kids = $p->is_type( 'variable' ) ? array_merge( $kids, $p->get_children() ) : $kids;
		}
		wop_read_ahead( $kids );
		foreach ( $products as $p ) {
			$words = wop_product_words( $p );
			$put( $p, $words ? $words : 'not sold wholesale' );
			foreach ( $p->is_type( 'variable' ) ? array_filter( array_map( 'wc_get_product', $p->get_children() ) ) : array() as $one ) {
				$item = wop_item( $one->get_id() );
				$put( $one, $item ? wop_money( $item['price'] ) . ' each' : 'not sold wholesale' );
			}
		}
	}
	fclose( $out );
	exit;
}

/** Reads an uploaded spreadsheet. Returns array( 'errors' => [...], 'changes' => id => answers ). Nothing is saved here. */
function wop_sheet_read( $text ) {
	$bad = function ( $why ) {
		return array( 'errors' => array( $why ), 'changes' => array() );
	};
	if ( 0 === strpos( $text, 'PK' ) || 0 === strpos( $text, "\xD0\xCF" ) ) {
		return $bad( 'That\'s an Excel file. In Excel or Google Sheets, save or download it as CSV, then upload that.' );
	}
	$text = preg_replace( '/^\xEF\xBB\xBF/', '', $text );
	$top  = (string) strtok( $text, "\r\n" );
	$by   = ',';
	foreach ( array( ';', "\t" ) as $mark ) {
		$by = substr_count( $top, $mark ) > substr_count( $top, $by ) ? $mark : $by;
	}
	$in = fopen( 'php://temp', 'r+' );
	fwrite( $in, $text );
	rewind( $in );
	$where = array();
	$names = array_map( 'strtolower', WOP_SHEET );
	foreach ( (array) fgetcsv( $in, 0, $by, '"', '' ) as $i => $title ) {
		$key = array_search( strtolower( trim( (string) $title ) ), $names, true );
		if ( $key ) {
			$where[ $key ] = $i;
		}
	}
	$asks = array_intersect( array( 'include', 'price', 'set', 'min', 'mix', 'addon' ), array_keys( $where ) );
	if ( ( ! isset( $where['id'] ) && ! isset( $where['sku'] ) ) || ! $asks ) {
		return $bad( 'That doesn\'t look like the wholesale spreadsheet. The first line needs an "ID" or "Item number" column and at least one of: Sell wholesale, Wholesale price, In a set, Minimum, Mix options, Add-on.' );
	}
	$rows = array();
	$n    = 1;
	while ( false !== ( $cells = fgetcsv( $in, 0, $by, '"', '' ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition
		++$n;
		if ( '' !== trim( implode( '', array_map( 'strval', $cells ) ) ) ) {
			$rows[ $n ] = $cells;
		}
	}
	fclose( $in );
	$cell = function ( $cells, $key ) use ( $where ) {
		return isset( $where[ $key ] ) ? trim( (string) ( $cells[ $where[ $key ] ] ?? '' ) ) : '';
	};
	wop_read_ahead( array_filter( array_map( function ( $c ) use ( $cell ) { return absint( $cell( $c, 'id' ) ); }, $rows ) ) );
	$errors  = array();
	$changes = array();
	$seen    = array();
	foreach ( $rows as $n => $cells ) {
		$id      = $cell( $cells, 'id' );
		$sku     = ltrim( $cell( $cells, 'sku' ), "'" );
		$id      = '' !== $id ? absint( $id ) : ( '' !== $sku ? (int) wc_get_product_id_by_sku( $sku ) : 0 );
		$product = $id ? wc_get_product( $id ) : null;
		if ( ! $product || ! $product->is_type( array( 'simple', 'variable', 'variation' ) ) ) {
			$errors[] = 'Line ' . $n . ': there\'s no product with ' . ( '' !== $cell( $cells, 'id' ) ? 'ID ' . $cell( $cells, 'id' ) : 'item number "' . $sku . '"' ) . ' that can be sold wholesale.';
			continue;
		}
		if ( isset( $seen[ $id ] ) ) {
			$errors[] = 'Line ' . $n . ' is the same product as line ' . $seen[ $id ] . '. Keep one of them.';
			continue;
		}
		$seen[ $id ] = $n;
		$was         = wop_own_answers( $product );
		$row         = $was;
		foreach ( $asks as $key ) {
			$r = wop_read_cell( $key, $cell( $cells, $key ) );
			if ( null === $r[0] ) {
				$errors[] = 'Line ' . $n . ': ' . $r[1];
			} elseif ( $product->is_type( 'variation' ) && '' !== $r[0] && 'price' !== $key && ! ( 'include' === $key && 'only' !== $r[0] ) ) {
				$errors[] = 'Line ' . $n . ': ' . WOP_SHEET[ $key ] . ' goes on the product\'s own line, not on one size or color.';
			} else {
				$row[ $key ] = $product->is_type( 'variation' ) && 'yes' === $r[0] ? '' : $r[0];
			}
		}
		if ( $row !== $was ) {
			$changes[ $id ] = $row;
		}
	}
	$more = count( $errors ) - 20;
	return array( 'errors' => $more > 0 ? array_merge( array_slice( $errors, 0, 20 ), array( 'And ' . $more . ' more lines like these.' ) ) : $errors, 'changes' => $changes );
}

/** Saves waiting changes for up to ten seconds, so a big spreadsheet can't run into the server's time limit. Returns how many are left. */
function wop_sheet_work() {
	$job = get_option( 'wop_sheet_job' );
	if ( ! is_array( $job ) || empty( $job['todo'] ) ) {
		return 0;
	}
	$stop = microtime( true ) + (float) apply_filters( 'wop_sheet_seconds', 10 );
	do {
		$id      = array_key_first( $job['todo'] );
		$product = wc_get_product( $id );
		if ( $product ) {
			wop_save_product( $product, $job['todo'][ $id ] );
			$product->save();
		}
		unset( $job['todo'][ $id ] );
	} while ( $job['todo'] && microtime( true ) < $stop );
	wop_forget();
	if ( $job['todo'] ) {
		update_option( 'wop_sheet_job', $job, false );
	} else {
		delete_option( 'wop_sheet_job' );
	}
	return count( $job['todo'] );
}
