<?php
/** The Wholesale tab on a product, the wholesale fields on each size or color, and the column in the products list. */

defined( 'ABSPATH' ) || exit;

add_filter(
	'woocommerce_product_data_tabs',
	function ( $tabs ) {
		$tabs['wholesale'] = array( 'label' => 'Wholesale', 'target' => 'wop_product_data', 'class' => array( 'show_if_simple', 'show_if_variable' ), 'priority' => 25 );
		return $tabs;
	}
);

/** What a product gets when its own answer is empty, in words. */
function wop_rule_words( $product ) {
	$s   = wop_settings();
	$id  = $product->get_id();
	$of  = function ( $key, $shop ) use ( $id ) {
		$cat = wop_cat_rule( $id, $key );
		return $cat ? $cat[0] : $shop;
	};
	$off = $of( 'discount', $s['discount'] );
	return array(
		'include' => wop_included( $id, '' ) ? 'yes' : 'no',
		'price'   => $off > 0 ? $off . '%' : 'none set',
		'set'     => $of( 'set', $s['set_size'] ),
		'mix'     => $of( 'mix', $s['mix'] ? 'yes' : 'no' ),
	);
}

/** "$9.00 each, sets of 12" or why it isn't on the wholesale page. */
function wop_product_words( $product ) {
	if ( ! wop_included( $product->get_id(), $product->get_meta( '_wop_include' ) ) ) {
		return '';
	}
	$items = array();
	$why   = '';
	foreach ( $product->is_type( 'variable' ) ? $product->get_children() : array( $product->get_id() ) as $id ) {
		$item = wop_look_up( (int) $id );
		if ( is_array( $item ) ) {
			$items[] = $item;
		} else {
			$why = $why ? $why : $item;
		}
	}
	if ( ! $items ) {
		return $why ? $why : 'Not on the page yet.';
	}
	$prices = array_column( $items, 'price' );
	return wop_money( min( $prices ) ) . ( max( $prices ) > min( $prices ) ? ' to ' . wop_money( max( $prices ) ) : '' ) . ' each'
		. ( $items[0]['set'] > 1 ? ', ' . ( $items[0]['mix'] ? 'mixed ' : '' ) . 'sets of ' . $items[0]['set'] : '' )
		. ( $items[0]['min'] > 1 ? ', minimum ' . $items[0]['min'] : '' ) . ( $items[0]['only'] ? ', wholesale only' : '' );
}

add_action(
	'woocommerce_product_data_panels',
	function () {
		global $product_object;
		if ( ! $product_object instanceof WC_Product ) {
			return;
		}
		$p    = $product_object;
		$rule = wop_rule_words( $p );
		$now  = 'auto-draft' === $p->get_status() ? '' : wop_product_words( $p );
		echo '<div id="wop_product_data" class="panel woocommerce_options_panel hidden"><div class="options_group">';
		wp_nonce_field( 'wop_product', '_wop_product', false );
		if ( 'auto-draft' !== $p->get_status() ) {
			echo '<p style="font-size:14px"><strong>Shops pay now:</strong> ' . esc_html( $now ? $now : 'not sold wholesale' ) . '</p>';
		}
		woocommerce_wp_select(
			array(
				'id'      => '_wop_include',
				'label'   => 'Sell wholesale',
				'style'   => 'width:100%;max-width:420px',
				'value'   => $p->get_meta( '_wop_include' ),
				'options' => array( '' => 'Follow my wholesale rules (now: ' . $rule['include'] . ')', 'yes' => 'Yes', 'only' => 'Wholesale only, hidden from my regular shop', 'no' => 'No' ),
			)
		);
		woocommerce_wp_text_input( array( 'id' => '_wop_price', 'label' => 'Wholesale price', 'value' => $p->get_meta( '_wop_price' ), 'placeholder' => 'none set' === $rule['price'] ? '' : $rule['price'] . ' off retail', 'description' => 'A price like 12.50, or a percent off retail like 40%.' . ( 'none set' === $rule['price'] ? '' : ' Empty uses your rule.' ) ) );
		woocommerce_wp_text_input( array( 'id' => '_wop_set', 'label' => 'How many in a set', 'type' => 'number', 'custom_attributes' => array( 'min' => 1, 'step' => 1 ), 'value' => $p->get_meta( '_wop_set' ), 'placeholder' => $rule['set'], 'description' => 'Empty uses your rule. 1 means they\'re sold one by one.' ) );
		woocommerce_wp_text_input( array( 'id' => '_wop_min', 'label' => 'Minimum quantity', 'type' => 'number', 'custom_attributes' => array( 'min' => 0, 'step' => 1 ), 'value' => $p->get_meta( '_wop_min' ), 'description' => 'The fewest pieces of this product in one order. Sizes and colors count together.' ) );
		woocommerce_wp_select( array( 'id' => '_wop_mix', 'style' => 'width:100%;max-width:420px', 'label' => 'Mix sizes, colors or scents in a set', 'value' => $p->get_meta( '_wop_mix' ), 'wrapper_class' => 'show_if_variable', 'options' => array( '' => 'Follow my wholesale rules (now: ' . $rule['mix'] . ')', 'yes' => 'Yes', 'no' => 'No, each set is all the same' ) ) );
		woocommerce_wp_checkbox( array( 'id' => '_wop_addon', 'label' => 'Add-on', 'value' => $p->get_meta( '_wop_addon' ), 'description' => 'Doesn\'t count toward the minimum order. For gift bags, signs or testers.' ) );
		echo '</div></div>';
	}
);

add_action(
	'woocommerce_admin_process_product_object',
	function ( $product ) {
		if ( ! isset( $_POST['_wop_product'] ) || ! wp_verify_nonce( sanitize_key( $_POST['_wop_product'] ), 'wop_product' ) ) {
			return;
		}
		$row = array();
		foreach ( array( 'include' => array( 'yes', 'no', 'only' ), 'mix' => array( 'yes', 'no' ), 'addon' => array( 'yes' ) ) as $k => $ok ) {
			$v         = sanitize_key( $_POST[ '_wop_' . $k ] ?? '' );
			$row[ $k ] = in_array( $v, $ok, true ) ? $v : '';
		}
		foreach ( array( 'set', 'min' ) as $k ) {
			$row[ $k ] = absint( $_POST[ '_wop_' . $k ] ?? 0 ) ?: '';
		}
		$row['price'] = wop_posted_price( $_POST['_wop_price'] ?? '', $product ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		wop_save_product( $product, $row );
		wop_forget();
	}
);

/** Reads a typed price. One that can't be read keeps the old one and says so. */
function wop_posted_price( $typed, $product ) {
	$typed = is_scalar( $typed ) ? trim( sanitize_text_field( wp_unslash( $typed ) ) ) : '';
	if ( '' === $typed ) {
		return '';
	}
	$percent = '%' === substr( $typed, -1 );
	$number  = wc_format_decimal( str_replace( get_woocommerce_currency_symbol(), '', html_entity_decode( rtrim( $typed, '% ' ) ) ) );
	$clean   = $number . ( $percent ? '%' : '' );
	if ( wop_parse_price( $clean ) ) {
		return $clean;
	}
	WC_Admin_Meta_Boxes::add_error( 'The wholesale price of ' . $product->get_name() . ' wasn\'t changed. Type a price like 12.50, or a percent off retail like 40%.' );
	return (string) $product->get_meta( '_wop_price' );
}

/* ---------- each size or color ---------- */

add_action(
	'woocommerce_variation_options_pricing',
	function ( $loop, $data, $post ) {
		$v = wc_get_product( $post->ID );
		if ( ! $v ) {
			return;
		}
		woocommerce_wp_text_input( array( 'id' => '_wop_price_' . $loop, 'name' => '_wop_price_v[' . $loop . ']', 'label' => 'Wholesale price', 'value' => $v->get_meta( '_wop_price' ), 'placeholder' => 'Same as the product', 'wrapper_class' => 'form-row form-row-first' ) );
		woocommerce_wp_select( array( 'id' => '_wop_include_' . $loop, 'name' => '_wop_include_v[' . $loop . ']', 'label' => 'Sell wholesale', 'value' => $v->get_meta( '_wop_include' ), 'options' => array( '' => 'Same as the product', 'no' => 'No' ), 'wrapper_class' => 'form-row form-row-last' ) );
	},
	10,
	3
);
add_action(
	'woocommerce_admin_process_variation_object',
	function ( $variation, $i ) {
		if ( ! isset( $_POST['_wop_price_v'][ $i ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification -- WooCommerce has checked it.
			return;
		}
		$include = sanitize_key( $_POST['_wop_include_v'][ $i ] ?? '' ); // phpcs:ignore WordPress.Security.NonceVerification
		wop_save_product( $variation, array( 'price' => wop_posted_price( $_POST['_wop_price_v'][ $i ], $variation ), 'include' => 'no' === $include ? 'no' : '' ) ); // phpcs:ignore WordPress.Security.NonceVerification, WordPress.Security.ValidatedSanitizedInput
		wop_forget();
	},
	10,
	2
);

/* ---------- the products list ---------- */

add_filter(
	'manage_edit-product_columns',
	function ( $columns ) {
		$at = array_search( 'price', array_keys( $columns ), true );
		$at = false === $at ? count( $columns ) : $at + 1;
		return array_slice( $columns, 0, $at, true ) + array( 'wop' => 'Wholesale' ) + array_slice( $columns, $at, null, true );
	},
	20
);
add_action(
	'manage_product_posts_custom_column',
	function ( $column, $id ) {
		if ( 'wop' === $column ) {
			$product = wc_get_product( $id );
			$words   = $product ? wop_product_words( $product ) : '';
			echo $words ? esc_html( $words ) : '<span aria-hidden="true">&ndash;</span><span class="screen-reader-text">Not sold wholesale</span>';
		}
	},
	10,
	2
);
add_action(
	'admin_head-edit.php',
	function () {
		if ( 'product' === ( get_current_screen()->post_type ?? '' ) ) {
			echo '<style>.wp-list-table .column-wop{width:13ch}@media(max-width:782px){.wp-list-table .column-wop{width:auto}}</style>';
		}
	}
);
