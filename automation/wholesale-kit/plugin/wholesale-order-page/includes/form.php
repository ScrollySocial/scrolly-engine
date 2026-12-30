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
		$s            = wop_settings();
		$items        = wop_items();
		$read         = wop_read_sets( is_array( $_POST['sets'] ?? null ) ? wp_unslash( $_POST['sets'] ) : array(), $items, $s['max_sets'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$errors       = $read['errors'];
		$form['sets'] = $read['sets'];
		if ( ! $errors ) {
			$lines = array();
			foreach ( $read['sets'] as $id => $n ) {
				$lines[] = $items[ $id ] + array( 'qty' => $n * $items[ $id ]['set'] );
			}
			$errors = wop_problems( $lines, $s['min_sets'], $s['min_total'], 'wop_money' );
		}
		$cert = $s['certificate'] ? wop_cert_save( $_FILES['wop_cert'] ?? null ) : null; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( is_array( $cert ) ) {
			$errors[] = $cert['error'];
			$cert     = null;
		}
		WC()->session->set_customer_session_cookie( true );
		// A good certificate is kept even if the sets need fixing, so nobody has to upload it twice.
		if ( $cert || ! empty( $_POST['wop_cert_remove'] ) ) {
			wop_cert_delete( wop_session_cert() );
			WC()->session->set( 'wop_cert', $cert );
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
		foreach ( $read['sets'] as $id => $n ) {
			$product                 = wc_get_product( $id );
			$parent                  = $product->get_parent_id();
			$GLOBALS['wop_adding'][] = $id;
			$GLOBALS['wop_adding'][] = $parent;
			$key                     = WC()->cart->add_to_cart( $parent ? $parent : $id, $n * $items[ $id ]['set'], $parent ? $id : 0, $parent ? $product->get_variation_attributes() : array(), array( 'wop' => 1 ) );
			if ( $key ) {
				$added[] = $key;
			} else {
				$left     = $product->managing_stock() && $product->get_stock_quantity() > 0 ? (int) $product->get_stock_quantity() : 0;
				$errors[] = $left ? sprintf( 'We only have %d of %s right now, so please pick fewer sets.', $left, $items[ $id ]['name'] ) : $items[ $id ]['name'] . ' is out of stock right now. Please take it off your order.';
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
		$rows[] = array( 'Price', 'from ' . wop_money( min( $prices ) ) . ' to ' . wop_money( max( $prices ) ) . ' a ' . $s['piece'] . ', shown next to each one.' );
	}
	$sizes  = array_unique( array_column( $main, 'set' ) );
	$rows[] = array( 'Sets', 1 === count( $sizes ) ? 'each set is ' . reset( $sizes ) . ' of the same ' . $s['piece'] . '.' : 'the number in a set is shown next to each ' . $s['piece'] . '.' );
	$min    = $s['min_sets'] . ( 1 === (int) $s['min_sets'] ? ' set' : ' sets' );
	if ( 1 === count( $sizes ) ) {
		$min .= ' (' . $s['min_sets'] * reset( $sizes ) . ' ' . $s['pieces'] . ')';
	}
	$rows[] = array( 'Minimum order', $min . ( $s['min_total'] > 0 ? ', and at least ' . wop_money( $s['min_total'] ) . ' before shipping' : '' ) . '. You can mix and match.' );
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
		$rules  = array(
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
		<section id="wholesale-order" class="wop" style="<?php echo esc_attr( $style ); ?>" data-rules="<?php echo esc_attr( wp_json_encode( $rules ) ); ?>">
			<?php if ( $s['intro'] ) : ?>
				<p class="wop-intro"><?php echo nl2br( esc_html( $s['intro'] ) ); ?></p>
			<?php endif; ?>
			<h2>Place your order</h2>
			<?php if ( $errors ) : ?>
				<div class="wop-errors" role="alert"><?php foreach ( $errors as $e ) : ?><p><?php echo esc_html( $e ); ?></p><?php endforeach; ?></div>
			<?php endif; ?>
			<form method="post" action="#wholesale-order" enctype="multipart/form-data">
				<input type="hidden" name="wop_order" value="1">
				<?php wp_nonce_field( 'wop_order', '_wop_order', false ); ?>
				<ul class="wop-list">
				<?php
				foreach ( $items as $id => $item ) :
					$field = 'wop-sets-' . $id;
					?>
					<li class="wop-row<?php echo $item['addon'] ? ' wop-addon' : ''; ?>">
						<?php echo $item['image'] ? wp_get_attachment_image( $item['image'], 'thumbnail', false, array( 'alt' => '', 'class' => 'wop-img' ) ) : '<span class="wop-img" aria-hidden="true"></span>'; ?>
						<label for="<?php echo esc_attr( $field ); ?>"><?php echo esc_html( $item['name'] ); ?>
							<small><?php echo esc_html( ( $item['addon'] ? 'Add-on. ' : '' ) . 'Set of ' . $item['set'] . ' for ' . wop_money( $item['set'] * $item['price'] ) . ' (' . wop_money( $item['price'] ) . ' each)' ); ?></small>
						</label>
						<span class="wop-qty">
							<button type="button" class="wop-step" data-step="-1" aria-label="<?php echo esc_attr( 'One less set of ' . $item['name'] ); ?>">&minus;</button>
							<input id="<?php echo esc_attr( $field ); ?>" name="sets[<?php echo (int) $id; ?>]" type="number" inputmode="numeric" min="0" max="<?php echo (int) $s['max_sets']; ?>" step="1" value="<?php echo (int) ( $sets[ $id ] ?? 0 ); ?>" data-price="<?php echo esc_attr( $item['price'] ); ?>" data-set="<?php echo (int) $item['set']; ?>"<?php echo $item['addon'] ? ' data-addon="1"' : ''; ?>>
							<button type="button" class="wop-step" data-step="1" aria-label="<?php echo esc_attr( 'One more set of ' . $item['name'] ); ?>">+</button>
						</span>
						<span class="wop-unit" aria-hidden="true">sets</span>
					</li>
				<?php endforeach; ?>
				</ul>
				<p class="wop-total" aria-live="polite" data-total></p>
				<?php if ( $s['certificate'] && wc_tax_enabled() ) : ?>
					<div class="wop-cert">
						<label for="wop-cert">Resale certificate (optional)</label>
						<?php if ( $cert ) : ?>
							<p class="wop-ok">✓ We have your certificate. <label class="wop-check"><input type="checkbox" name="wop_cert_remove" value="1"> Remove it</label></p>
						<?php endif; ?>
						<p id="wop-cert-hint">Add it here and we won't charge sales tax on your wholesale order. A PDF or a photo is fine, up to 8 MB.</p>
						<input id="wop-cert" name="wop_cert" type="file" accept=".pdf,.jpg,.jpeg,.png,.heic,.heif,.webp,application/pdf,image/*" aria-describedby="wop-cert-hint">
					</div>
				<?php endif; ?>
				<p><button class="button alt wp-element-button wop-go" type="submit">Check out</button></p>
			</form>
			<?php
			$how = 'no' === $atts['how_it_works'] ? array() : wop_how_it_works();
			if ( $how ) :
				?>
				<h2>How it works</h2>
				<ul class="wop-how"><?php foreach ( $how as $row ) : ?><li><strong><?php echo esc_html( $row[0] ); ?>:</strong> <?php echo esc_html( $row[1] ); ?></li><?php endforeach; ?></ul>
			<?php endif; ?>
		</section>
		<?php
		return ob_get_clean();
	}
);
