<?php
/** The order form, shown wherever [wholesale_order_form] is, and what happens when someone presses "Check out". */

defined( 'ABSPATH' ) || exit;

$GLOBALS['wop_form'] = array( 'errors' => array(), 'sets' => null );

/** Is this the page with the form on it? Page caches must leave it alone: it shows each visitor's own cart. */
function wop_is_form_page() {
	$post = is_singular() ? get_post() : null;
	return $post && ( (int) wop_settings()['page_id'] === (int) $post->ID || has_shortcode( $post->post_content, 'wholesale_order_form' ) );
}
add_action(
	'template_redirect',
	function () {
		if ( wop_is_form_page() ) {
			wop_no_cache();
		}
	},
	1
);
function wop_no_cache() {
	if ( ! defined( 'DONOTCACHEPAGE' ) ) {
		define( 'DONOTCACHEPAGE', true );
	}
	if ( ! headers_sent() ) {
		nocache_headers();
	}
}

/** "Check out": swap the wholesale lines in the cart for the ones picked, then go to the normal checkout. */
add_action(
	'template_redirect',
	function () {
		if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || empty( $_POST['wop_order'] ) || ! WC()->cart ) {
			return;
		}
		$form = &$GLOBALS['wop_form'];
		if ( ! is_string( $_POST['_wop_order'] ?? null ) || ! wp_verify_nonce( sanitize_key( $_POST['_wop_order'] ), 'wop_order' ) ) {
			$form['errors'][] = 'This page was open for a long time. Please try again.';
			return;
		}
		$s      = wop_settings();
		$posted = is_array( $_POST['sets'] ?? null ) ? wp_unslash( $_POST['sets'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$items  = array();
		$gone   = '';
		foreach ( $posted as $id => $n ) {
			$item = ! in_array( $n, array( '', '0' ), true ) ? wop_item( (int) $id ) : null;
			if ( $item ) {
				$items[ (int) $id ] = $item;
			} elseif ( ! in_array( $n, array( '', '0' ), true ) ) {
				$gone = 'Something you picked isn\'t sold wholesale any more, so it\'s off the list. Please check your order.';
			}
		}
		$read         = wop_read_picks( $posted, $items, $s['max_sets'] );
		$errors       = $read['errors'];
		$form['sets'] = $read['picked'];
		if ( $gone ) {
			$errors[] = $gone;
		}
		// Servers drop fields after the first 1,000 or so. The last field on the form shows that all of it arrived.
		if ( empty( $_POST['wop_end'] ) ) {
			$errors[] = 'Your order was too long for our website to read, so nothing was ordered. Please turn on JavaScript in your browser and try again, or email us your order.';
		}
		if ( ! $errors ) {
			$lines = array();
			foreach ( $read['picked'] as $id => $n ) {
				$lines[] = $items[ $id ] + array( 'qty' => wop_qty( $items[ $id ], $n ) );
			}
			$errors = array_merge( wop_problems( $lines, $s['min_sets'], $s['min_total'], 'wop_money' ), wop_stock_problems( $lines ) );
		}
		$who = wop_keep_who( wp_unslash( $_POST['wop_business'] ?? '' ), wp_unslash( $_POST['wop_po'] ?? '' ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- cleaned inside.
		if ( $who ) {
			$errors[] = $who;
		}
		$cert = $s['certificate'] ? wop_cert_save( $_FILES['wop_cert'] ?? null ) : null; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( is_array( $cert ) ) {
			$errors[] = $cert['error'];
			$cert     = null;
		}
		WC()->session->set_customer_session_cookie( true );
		// A good certificate is kept even if the sets need fixing, so nobody has to upload it twice.
		if ( $cert || ! empty( $_POST['wop_cert_remove'] ) ) {
			wop_cert_delete( (string) WC()->session->get( 'wop_cert' ) );
			WC()->session->set( 'wop_cert', $cert );
			if ( ! $cert ) {
				wop_kept_drop( get_current_user_id() );
			}
		}
		if ( $errors ) {
			$form['errors'] = $errors;
			return;
		}

		$before = wop_cart_lines();
		foreach ( array_keys( $before ) as $key ) {
			WC()->cart->remove_cart_item( $key );
		}
		$added = array();
		foreach ( $read['picked'] as $id => $n ) {
			$product                 = wc_get_product( $id );
			$parent                  = $product->get_parent_id();
			$GLOBALS['wop_adding'][] = $id;
			$GLOBALS['wop_adding'][] = $parent;
			$key                     = WC()->cart->add_to_cart( $parent ? $parent : $id, wop_qty( $items[ $id ], $n ), $parent ? $id : 0, $parent ? $product->get_variation_attributes() : array(), array( 'wop' => 1 ) );
			if ( $key ) {
				$added[] = $key;
			} else {
				$errors[] = $items[ $id ]['name'] . ' couldn\'t be added. Please take it off your order, or email us.';
			}
		}
		wc_clear_notices();
		if ( $errors ) {
			foreach ( $added as $key ) {
				WC()->cart->remove_cart_item( $key );
			}
			$form['errors'] = $errors;
			return;
		}
		wp_safe_redirect( wop_cart_has_retail() && wop_session_cert() ? wc_get_cart_url() : wc_get_checkout_url() );
		exit;
	}
);

/** One number box, with its buttons, for one thing shops can buy. */
function wop_box( $id, $item, $n, $steps = true ) {
	$s    = wop_settings();
	$max  = $s['max_sets'] * ( $item['mix'] ? $item['set'] : 1 );
	$unit = $item['mix'] || 1 === $item['set'] ? $item['name'] : 'sets of ' . $item['name'];
	if ( null !== $item['left'] && $item['left'] < ( $item['mix'] ? 1 : $item['set'] ) && ! $n ) {
		return '<span class="wop-out">Sold out</span>';
	}
	$button = function ( $by, $sign, $word ) use ( $unit ) {
		return '<button type="button" class="wop-step" data-step="' . $by . '" aria-label="' . esc_attr( $word . ' ' . $unit ) . '">' . $sign . '</button>';
	};
	return '<span class="wop-qty">' . ( $steps ? $button( -1, '&minus;', 'Fewer' ) : '' )
		. '<input id="wop-sets-' . (int) $id . '" name="sets[' . (int) $id . ']" type="number" inputmode="numeric" min="0" step="1" max="' . (int) $max . '" value="' . (int) $n . '" data-price="' . esc_attr( $item['price'] ) . '" aria-label="' . esc_attr( 'How many ' . $unit ) . '">'
		. ( $steps ? $button( 1, '+', 'More' ) : '' ) . '</span>';
}

/** What an option is called to shoppers: "Navy", not "navy". */
function wop_option_name( $attribute, $value ) {
	$taxonomy = 0 === strpos( $attribute, 'attribute_' ) ? substr( $attribute, 10 ) : $attribute;
	$term     = taxonomy_exists( $taxonomy ) ? get_term_by( 'slug', $value, $taxonomy ) : null;
	return $term ? wp_specialchars_decode( $term->name ) : $value;
}

/** Sizes across the top and colors down the side, for a product with two kinds of options. */
function wop_grid( array $options, array $sets ) {
	$keys = array_keys( reset( $options )['options'] );
	$seen = array( array(), array() );
	foreach ( $options as $id => $o ) {
		foreach ( $keys as $k => $key ) {
			$seen[ $k ][ $o['options'][ $key ] ] = 1;
		}
	}
	$size   = preg_grep( '/size/i', $keys );
	$across = $size ? key( $size ) : ( count( $seen[0] ) < count( $seen[1] ) ? 0 : 1 );
	$down   = 1 - $across;
	$cells  = array();
	foreach ( $options as $id => $o ) {
		$cells[ $o['options'][ $keys[ $down ] ] ][ $o['options'][ $keys[ $across ] ] ] = $id;
	}
	$prices = count( array_unique( array_column( $options, 'price' ) ) ) > 1;
	$html   = '<div class="wop-scroll" tabindex="0" role="group" aria-label="' . esc_attr( 'Options for ' . reset( $options )['group_name'] ) . '"><table class="wop-grid"><thead><tr><th scope="col">' . esc_html( wc_attribute_label( $keys[ $down ], wc_get_product( reset( $options )['group'] ) ) ) . '</th>';
	foreach ( array_keys( $seen[ $across ] ) as $a ) {
		$html .= '<th scope="col">' . esc_html( wop_option_name( $keys[ $across ], $a ) ) . '</th>';
	}
	$html .= '</tr></thead><tbody>';
	foreach ( array_keys( $seen[ $down ] ) as $d ) {
		$html .= '<tr><th scope="row">' . esc_html( wop_option_name( $keys[ $down ], $d ) ) . '</th>';
		foreach ( array_keys( $seen[ $across ] ) as $a ) {
			$id    = $cells[ $d ][ $a ] ?? 0;
			$html .= '<td>' . ( $id ? wop_box( $id, $options[ $id ], $sets[ $id ] ?? 0, false ) . ( $prices ? '<small>' . esc_html( wop_money( $options[ $id ]['price'] ) ) . '</small>' : '' ) : '<span aria-label="Not made">&ndash;</span>' ) . '</td>';
		}
		$html .= '</tr>';
	}
	return $html . '</tbody></table></div>';
}

/** One product on the page. $options is id => item: one of them, or one for each size, color or scent. */
function wop_product_html( array $options, array $sets ) {
	$one    = reset( $options );
	$many   = (bool) $one['options'];
	$low    = min( array_column( $options, 'price' ) );
	$high   = max( array_column( $options, 'price' ) );
	$range  = function ( $a, $b ) { return wop_money( $a ) . ( $b > $a ? ' to ' . wop_money( $b ) : '' ); };
	$price  = $range( $low, $high ) . ' each';
	if ( $one['set'] > 1 ) {
		$price = ( $one['mix'] ? 'Mixed set of ' : 'Set of ' ) . $one['set'] . ' for ' . $range( $low * $one['set'], $high * $one['set'] ) . ' (' . $price . ')';
	}
	$retail = array_column( $options, 'retail' );
	$facts  = array( 'Suggested retail ' . $range( min( $retail ), max( $retail ) ) );
	if ( $one['min'] > 1 ) {
		$facts[] = 'Minimum ' . $one['min'];
	}
	$sku = $one['code'];
	if ( $sku ) {
		$facts[] = 'Item ' . $sku;
	}
	if ( ! $many && $one['barcode'] ) {
		$facts[] = 'Barcode ' . $one['barcode'];
	}
	$image = $one['image'];
	$view  = wop_settings()['view'];
	$find  = strtolower( implode( ' ', array_merge( array( $one['group_name'], $sku ), array_column( $options, 'name' ), array_column( $options, 'sku' ), array_column( $options, 'barcode' ) ) ) );
	$data  = array( 'set' => $one['set'], 'mix' => $one['mix'] ? 1 : 0, 'min' => $one['min'], 'addon' => $one['addon'] ? 1 : 0, 'cat' => $one['cat_min']['id'] ?? 0, 'name' => $one['group_name'], 'sub' => $one['sub'], 'sold' => $one['sold'], 'made' => $one['made'], 'low' => $low, 'group' => $one['group'], 'find' => $find );
	$html  = '<li class="wop-product' . ( $one['addon'] ? ' wop-addon' : '' ) . '"';
	foreach ( $data as $k => $v ) {
		$html .= ' data-' . $k . '="' . esc_attr( $v ) . '"';
	}
	$html .= '><div class="wop-row"><button type="button" class="wop-zoom" data-zoom aria-label="' . esc_attr( 'See more of ' . $one['group_name'] ) . '">' . ( $image ? wp_get_attachment_image( $image, 'woocommerce_thumbnail', false, array( 'alt' => '', 'class' => 'wop-img', 'loading' => 'lazy', 'sizes' => 'photos' === $view ? '(max-width: 600px) 45vw, 240px' : '96px' ) ) : '<span class="wop-img" aria-hidden="true"></span>' ) . '</button>';
	$text  = esc_html( $one['group_name'] ) . '<small>' . esc_html( ( $one['addon'] ? 'Add-on. ' : '' ) . $price ) . '</small><small>' . esc_html( implode( ' · ', $facts ) ) . '</small>';
	if ( ! $many ) {
		$id = key( $options );
		return $html . '<label class="wop-name" for="wop-sets-' . (int) $id . '">' . $text . '</label>' . wop_box( $id, $one, $sets[ $id ] ?? 0 ) . '<span class="wop-unit" aria-hidden="true">' . ( $one['set'] > 1 ? 'sets' : '' ) . '</span></div><p class="wop-state" data-state></p></li>';
	}
	$grid  = 2 === count( $one['options'] );
	$open  = ( 'list' === $view && count( $options ) <= 3 ) || array_intersect_key( $sets, $options );
	$html .= '<div class="wop-name">' . $text . '</div></div><details class="wop-options"' . ( $open ? ' open' : '' ) . '><summary><span class="wop-link">Choose options<span class="wop-many"> (' . count( $options ) . ')</span></span></summary><p class="wop-hint">' . esc_html( $one['mix'] || 1 === $one['set'] ? 'Type how many pieces you want of each.' : 'Type how many sets of ' . $one['set'] . ' you want of each.' ) . '</p>';
	if ( $grid ) {
		$html .= wop_grid( $options, $sets );
	} else {
		$html .= '<ul class="wop-list">';
		foreach ( $options as $id => $o ) {
			$label = array();
			foreach ( $o['options'] as $k => $v ) {
				$label[] = wop_option_name( $k, $v );
			}
			$html .= '<li class="wop-row"><label class="wop-name" for="wop-sets-' . (int) $id . '">' . esc_html( implode( ', ', $label ) ) . ( $high > $low ? '<small>' . esc_html( wop_money( $o['price'] ) ) . ' each</small>' : '' ) . '</label>' . wop_box( $id, $o, $sets[ $id ] ?? 0 ) . '<span class="wop-unit" aria-hidden="true">' . ( $o['set'] > 1 && ! $o['mix'] ? 'sets' : '' ) . '</span></li>';
		}
		$html .= '</ul>';
	}
	return $html . '</details><p class="wop-state" data-state></p></li>';
}

/** The lines under "How it works", written from the settings so they always match what the checkout does. */
function wop_how_it_works() {
	$s     = wop_settings();
	$items = wop_items();
	$rows  = array();
	$main  = array_filter( $items, function ( $i ) { return ! $i['addon']; } );
	if ( ! $main ) {
		return $rows;
	}
	$prices = array_unique( array_column( $main, 'price' ) );
	$retail = array_unique( array_column( $main, 'retail' ) );
	if ( 1 === count( $prices ) ) {
		$rows[] = array( 'Price', wop_money( reset( $prices ) ) . ' a ' . $s['piece'] . ( 1 === count( $retail ) && reset( $retail ) > reset( $prices ) ? '. Retail is ' . wop_money( reset( $retail ) ) . '.' : '.' ) );
	} else {
		$rows[] = array( 'Price', 'from ' . wop_money( min( $prices ) ) . ' to ' . wop_money( max( $prices ) ) . ' each, shown next to each product.' );
	}
	$sizes  = array_unique( array_column( $main, 'set' ) );
	$mixes  = array_filter( array_column( $main, 'mix' ) );
	if ( array( 1 ) !== array_values( $sizes ) ) {
		$rows[] = array( 'Sets', 1 === count( $sizes ) && ! $mixes ? 'each set is ' . reset( $sizes ) . ' of the same ' . $s['piece'] . '.' : 'the number in a set is shown next to each product' . ( $mixes ? ', and whether you can mix the options.' : '.' ) );
	}
	$min    = $s['min_sets'] . ( 1 === (int) $s['min_sets'] ? ' set' : ' sets' );
	if ( 1 === count( $sizes ) ) {
		$min .= ' (' . $s['min_sets'] * reset( $sizes ) . ' ' . $s['pieces'] . ')';
	}
	$cats = array();
	foreach ( $items as $i ) {
		if ( $i['cat_min'] ) {
			$cats[ $i['cat_min']['id'] ] = ' If you order from ' . $i['cat_min']['name'] . ', pick at least ' . $i['cat_min']['min'] . ' ' . $s['pieces'] . '.';
		}
	}
	$rows[] = array( 'Minimum order', $min . ( $s['min_total'] > 0 ? ', and at least ' . wop_money( $s['min_total'] ) . ' before shipping' : '' ) . '. You can mix and match.' . implode( '', $cats ) );
	if ( count( $main ) < count( $items ) ) {
		$rows[] = array( 'Add-ons', 'you can add these to any wholesale order. They don\'t count toward the minimum number of sets.' );
	}
	if ( '' !== $s['lead_time'] ) {
		$rows[] = array( 'Lead time', rtrim( $s['lead_time'], '.' ) . '.' );
	}
	if ( 'sets' === $s['shipping'] ) {
		$rows[] = array( 'Shipping', ( $s['ship_base'] > 0 ? wop_money( $s['ship_base'] ) . ' plus ' : '' ) . wop_money( $s['ship_per_set'] ) . ' a set.' );
	} else {
		$rows[] = array( 'Shipping', 'shown at checkout, once you add your address.' );
	}
	if ( wc_tax_enabled() && $s['certificate'] ) {
		$rows[] = array( 'Sales tax', 'add your resale certificate to the order form and we won\'t charge sales tax. Without one, any sales tax is added at checkout.' );
	}
	if ( 'required' === $s['accounts'] ) {
		$rows[] = array( 'Account', 'you make one at checkout, or log in. It keeps your past orders in one place, so it\'s quick to order again.' );
	}
	if ( $s['barcodes'] ) {
		$rows[] = array( 'Barcodes', 'yes' === $s['barcodes'] ? 'our packaging has barcodes.' : 'our packaging doesn\'t have barcodes.' );
	}
	foreach ( $s['notes'] as $n ) {
		$rows[] = array( $n['title'], $n['text'] );
	}
	return $rows;
}

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_register_style( 'wop-form', WOP_URL . 'assets/form.css', array(), WOP_VERSION );
		wp_register_script( 'wop-form', WOP_URL . 'assets/form.js', array(), WOP_VERSION, true );
	}
);

add_shortcode(
	'wholesale_order_form',
	function ( $atts ) {
		$atts  = shortcode_atts( array( 'how_it_works' => 'yes' ), $atts, 'wholesale_order_form' );
		$s     = wop_settings();
		$items = wop_items();
		if ( ! $items ) {
			return current_user_can( 'manage_woocommerce' ) ? '<p>Only you can see this: pick your wholesale products in WooCommerce → Wholesale page, and the order form shows up here.</p>' : '';
		}
		wop_no_cache();
		wp_enqueue_style( 'wop-form' );
		wp_enqueue_script( 'wop-form' );
		$errors = $GLOBALS['wop_form']['errors'];
		$sets   = $GLOBALS['wop_form']['sets'] ?? wop_cart_sets();
		$cert   = wop_session_cert();
		$cats   = array();
		foreach ( $items as $item ) {
			if ( $item['cat_min'] ) {
				$cats[ $item['cat_min']['id'] ] = $item['cat_min'];
			}
		}
		$rules = array(
			'catMins'  => array_values( $cats ),
			'tops'     => $s['highlights'] ? 1 : 0,
			'now'      => time(),
			'minSets'  => (int) $s['min_sets'],
			'minTotal' => (float) $s['min_total'],
			'piece'    => $s['piece'],
			'pieces'   => $s['pieces'],
			'symbol'   => html_entity_decode( get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8' ),
			'format'   => get_woocommerce_price_format(),
			'decimals' => wc_get_price_decimals(),
			'point'    => wc_get_price_decimal_separator(),
			'comma'    => wc_get_price_thousand_separator(),
		);
		$style = ( $s['accent'] ? '--wop-accent:' . $s['accent'] . ';' : '' ) . ( $s['accent_text'] ? '--wop-accent-text:' . $s['accent_text'] . ';' : '' );
		ob_start();
		?>
		<section id="wholesale-order" class="wop<?php echo 'photos' === $s['view'] ? ' wop-photos' : ''; ?>" data-look="<?php echo esc_url( add_query_arg( 'action', 'wop_look', admin_url( 'admin-ajax.php' ) ) ); ?>" data-past="<?php echo esc_attr( wp_json_encode( wop_asked_order() ) ); ?>" style="<?php echo esc_attr( $style ); ?>" data-rules="<?php echo esc_attr( wp_json_encode( $rules ) ); ?>">
			<?php if ( $s['intro'] ) : ?>
				<p class="wop-intro"><?php echo nl2br( esc_html( $s['intro'] ) ); ?></p>
			<?php endif; ?>
			<?php if ( $errors ) : ?>
				<div class="wop-errors" role="alert"><?php foreach ( $errors as $e ) : ?><p><?php echo esc_html( $e ); ?></p><?php endforeach; ?></div>
			<?php endif; ?>
			<?php
			$how = 'no' === $atts['how_it_works'] ? array() : wop_how_it_works();
			if ( $how ) :
				?>
				<details class="wop-how">
					<summary><h2>How it works</h2></summary>
					<ul>
						<?php foreach ( $how as $row ) : ?>
							<li><strong><?php echo esc_html( $row[0] ); ?>:</strong> <?php echo esc_html( $row[1] ); ?></li>
						<?php endforeach; ?>
					</ul>
				</details>
			<?php endif; ?>
			<h2>Place your order</h2>
			<p class="wop-note" role="status" data-note hidden></p>
			<form method="post" action="#wholesale-order" enctype="multipart/form-data">
				<input type="hidden" name="wop_order" value="1">
				<?php wp_nonce_field( 'wop_order', '_wop_order', false ); ?>
				<?php
				$groups = array();
				foreach ( $items as $id => $item ) {
					$groups[ $item['addon'] ? 'addons' : $item['cat'] ][ $item['group'] ][ $id ] = $item;
				}
				$names = array( 'addons' => 'Add-ons', 0 => 'More' );
				$order = array();
				foreach ( array_keys( $groups ) as $cat ) {
					$term = isset( $names[ $cat ] ) || (int) get_option( 'default_product_cat' ) === (int) $cat ? null : get_term( $cat, 'product_cat' );
					if ( $term instanceof WP_Term ) {
						$names[ $cat ] = wp_specialchars_decode( $term->name );
						$order[ $cat ] = array( 0, (int) get_term_meta( $cat, 'order', true ), strtolower( $names[ $cat ] ) );
					} else {
						$names[ $cat ] = $names[ $cat ] ?? 'More';
						$order[ $cat ] = array( 'addons' === $cat ? 2 : 1, 0, '' );
					}
				}
				asort( $order );
				$count = array_sum( array_map( 'count', $groups ) );
				$subs  = array();
				foreach ( $items as $item ) {
					if ( $item['sub'] && ! $item['addon'] && ! isset( $subs[ $item['sub'] ] ) ) {
						$term = get_term( $item['sub'], 'product_cat' );
						if ( $term instanceof WP_Term ) {
							$subs[ $item['sub'] ] = array( 'in' => $item['cat'], 'name' => wp_specialchars_decode( $term->name ) );
						}
					}
				}
				if ( $count > 8 ) :
					?>
					<div class="wop-tools" hidden>
						<div data-mark></div>
						<div class="wop-look">
							<input type="search" autocomplete="off" aria-label="Find a product" placeholder="Search" data-find>
							<?php if ( count( $order ) > 1 ) : ?>
								<select class="wop-pick" aria-label="Category" data-pick>
									<option value="|">All categories</option>
									<?php
									foreach ( array_keys( $order ) as $cat ) {
										echo '<option value="' . esc_attr( $cat ) . '|">' . esc_html( $names[ $cat ] ) . '</option>';
										$in = array_filter( $subs, function ( $x ) use ( $cat ) { return $x['in'] === $cat; } );
										foreach ( count( $in ) > 1 ? $in : array() as $id => $x ) {
											echo '<option value="' . esc_attr( $cat . '|' . $id ) . '">' . esc_html( $names[ $cat ] . ': ' . $x['name'] ) . '</option>';
										}
									}
									?>
								</select>
							<?php endif; ?>
						</div>
						<?php if ( count( $order ) > 1 ) : ?>
							<div class="wop-chips" role="group" aria-label="Categories">
								<button type="button" class="wop-chip" data-show="" aria-pressed="true">Everything</button>
								<?php foreach ( array_keys( $order ) as $cat ) : ?>
									<button type="button" class="wop-chip" data-show="<?php echo esc_attr( $cat ); ?>" aria-pressed="false"><?php echo esc_html( $names[ $cat ] ); ?></button>
								<?php endforeach; ?>
							</div>
							<?php if ( $subs ) : ?>
								<div class="wop-chips wop-subs" role="group" aria-label="Inside this category" hidden>
									<?php foreach ( $subs as $id => $s2 ) : ?>
										<button type="button" class="wop-chip" data-in="<?php echo esc_attr( $s2['in'] ); ?>" data-sub="<?php echo esc_attr( $id ); ?>" aria-pressed="false"><?php echo esc_html( $s2['name'] ); ?></button>
									<?php endforeach; ?>
								</div>
							<?php endif; ?>
						<?php endif; ?>
						<div class="wop-line">
							<p class="wop-found" role="status" data-found></p>
							<select aria-label="Sort" data-sort>
								<option value="">Sort: <?php echo count( $order ) > 1 ? 'by category' : 'our order'; ?></option>
								<?php if ( $s['highlights'] && max( array_column( $items, 'sold' ) ) > 0 ) : ?>
									<option value="sold">Bestsellers</option>
								<?php endif; ?>
								<option value="made">Newest</option>
								<option value="low">Price: low to high</option>
								<option value="high">Price: high to low</option>
								<option value="name">Name: A to Z</option>
							</select>
							<span class="wop-views" role="group" aria-label="How to show products">
								<button type="button" data-view="photos" aria-pressed="false">Photos</button><button type="button" data-view="list" aria-pressed="false">List</button>
							</span>
						</div>
					</div>
					<?php foreach ( array( 'best' => 'Bestsellers', 'new' => 'New', 'flat' => '' ) as $k => $title ) : ?>
						<div class="wop-cat" data-extra="<?php echo esc_attr( $k ); ?>" hidden>
							<?php if ( $title ) : ?>
								<h3><?php echo esc_html( $title ); ?></h3>
							<?php endif; ?>
							<ul class="wop-list"></ul>
							<button type="button" class="wop-chip wop-all" data-all hidden></button>
						</div>
					<?php endforeach; ?>
				<?php endif; ?>
				<?php foreach ( array_keys( $order ) as $cat ) : ?>
					<div class="wop-cat" data-cat="<?php echo esc_attr( $cat ); ?>">
						<?php if ( count( $order ) > 1 ) : ?>
							<h3><?php echo esc_html( $names[ $cat ] ); ?></h3>
						<?php endif; ?>
						<ul class="wop-list">
							<?php
							foreach ( $groups[ $cat ] as $options ) {
								echo wop_product_html( $options, $sets ); // phpcs:ignore WordPress.Security.EscapeOutput -- every value is escaped where it's built.
							}
							?>
						</ul>
						<button type="button" class="wop-chip wop-all" data-all hidden></button>
					</div>
				<?php endforeach; ?>
				<p class="wop-kept" data-kept hidden>We kept the order you started. <button type="button" data-clear>Start over</button></p>
				<div class="wop-total"><span aria-live="polite" data-total></span><button type="button" data-review hidden>Review order</button></div>
				<div class="wop-who">
					<p><label for="wop-business">Business name</label><input id="wop-business" name="wop_business" type="text" maxlength="100" autocomplete="organization" required value="<?php echo esc_attr( wop_business() ); ?>"></p>
					<p><label for="wop-po">PO number (optional)</label><input id="wop-po" name="wop_po" type="text" maxlength="50" autocomplete="off" value="<?php echo esc_attr( wop_po() ); ?>"></p>
				</div>
				<?php if ( $s['certificate'] && wc_tax_enabled() ) : ?>
					<div class="wop-cert">
						<label for="wop-cert">Resale certificate (optional)</label>
						<?php if ( $cert ) : ?>
							<p class="wop-ok">✓ We have your certificate<?php echo esc_html( wop_is_kept( $cert ) ? ' from ' . wop_kept_date( $cert ) . ', so you don\'t need to add it again' : '' ); ?>. <label class="wop-check"><input type="checkbox" name="wop_cert_remove" value="1"> Remove it</label></p>
						<?php endif; ?>
						<p id="wop-cert-hint">Add it here and we won't charge sales tax on your wholesale order. A PDF or a photo is fine, up to 8 MB.</p>
						<input id="wop-cert" name="wop_cert" type="file" accept=".pdf,.jpg,.jpeg,.png,.heic,.heif,.webp,application/pdf,image/*" aria-describedby="wop-cert-hint">
					</div>
				<?php endif; ?>
				<input type="hidden" name="wop_end" value="1">
				<p><button class="button alt wp-element-button wop-go" type="submit">Check out</button></p>
			</form>
			<dialog class="wop-box" data-box aria-label="Product">
				<button type="button" class="wop-shut" data-shut aria-label="Close">&times;</button>
				<div class="wop-shots"><img alt="" data-shot hidden><div class="wop-thumbs" data-thumbs></div></div>
				<div class="wop-about">
					<h3 data-title></h3>
					<p data-facts></p>
					<div data-text></div>
					<div class="wop-buy" data-buy></div>
				</div>
			</dialog>
		</section>
		<?php
		return ob_get_clean();
	}
);
