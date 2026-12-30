<?php
/** WooCommerce → Wholesale page: the checklist, the file for Claude, the settings, and a box on wholesale orders. */

defined( 'ABSPATH' ) || exit;

function wop_admin_url() {
	return admin_url( 'admin.php?page=wholesale-order-page' );
}

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'woocommerce', 'Wholesale page', 'Wholesale page', 'manage_woocommerce', 'wholesale-order-page', 'wop_admin_page' );
	}
);
add_filter(
	'plugin_action_links_' . plugin_basename( WOP_DIR . 'wholesale-order-page.php' ),
	function ( $links ) {
		array_unshift( $links, '<a href="' . esc_url( wop_admin_url() ) . '">Settings</a>' );
		return $links;
	}
);

/** Everything that has to be right before shops order. Each line is array( ok|look|fix, text ). */
function wop_checklist() {
	$s     = wop_settings();
	$items = wop_items();
	$out   = array();
	$main  = array_filter( $items, function ( $i ) { return ! $i['addon']; } );
	$out[] = $main ? array( 'ok', count( $items ) . ' products on the wholesale page.' ) : array( 'fix', 'Pick your wholesale products and prices.' );
	if ( count( $items ) < count( $s['products'] ) ) {
		$out[] = array( 'look', 'Some products you picked were deleted from the shop, so they no longer show.' );
	}
	foreach ( $items as $id => $i ) {
		$p = wc_get_product( $id );
		if ( ! $s['made_to_order'] && ! $p->is_in_stock() ) {
			$out[] = array( 'look', $i['name'] . ' is out of stock, so shops can\'t order it until you restock (or turn on made to order).' );
		}
		if ( 'store' === $s['shipping'] && ! $p->get_weight() ) {
			$out[] = array( 'look', $i['name'] . ' has no weight. Live carrier prices need one.' );
		}
	}
	$page = $s['page_id'] ? get_post( $s['page_id'] ) : null;
	if ( ! $page || 'trash' === $page->post_status ) {
		$out[] = array( 'fix', 'Make the page with the button below.' );
	} elseif ( 'publish' !== $page->post_status ) {
		$out[] = array( 'look', 'The page is still a draft. Preview it, place a test order, then publish it.' );
	} else {
		$out[] = array( 'ok', 'The page is live: ' . get_permalink( $page ) );
	}
	$pay   = WC()->payment_gateways() ? WC()->payment_gateways()->get_available_payment_gateways() : array();
	$out[] = $pay ? array( 'ok', 'Payment is on: ' . implode( ', ', array_map( function ( $g ) { return wp_strip_all_tags( $g->get_title() ); }, $pay ) ) . '.' ) : array( 'fix', 'No payment method is on (WooCommerce → Settings → Payments).' );
	$rates = 0;
	foreach ( WC_Shipping_Zones::get_zones() as $z ) {
		$rates += count( array_filter( $z['shipping_methods'], function ( $m ) { return $m->is_enabled() && 'local_pickup' !== $m->id; } ) );
	}
	$rates += count( array_filter( ( new WC_Shipping_Zone( 0 ) )->get_shipping_methods( true ), function ( $m ) { return 'local_pickup' !== $m->id; } ) );
	$out[]  = $rates ? array( 'ok', 'Your shop has a delivery option.' ) : array( 'fix', 'Your shop has no delivery option, so nobody can check out (WooCommerce → Settings → Shipping).' );
	if ( 'sets' === $s['shipping'] && ! $s['ship_base'] && ! $s['ship_per_set'] ) {
		$out[] = array( 'fix', 'Wholesale shipping is priced by the set, but the price is 0.' );
	}
	if ( ! wc_tax_enabled() ) {
		$out[] = array( 'look', 'Your shop doesn\'t charge sales tax, so the certificate box is hidden.' );
	} elseif ( $s['certificate'] ) {
		$dir   = wop_cert_dir();
		$out[] = is_dir( $dir ) && wp_is_writable( $dir ) && function_exists( 'openssl_encrypt' ) ? array( 'ok', 'Certificates can be uploaded and go to ' . wop_cert_email() . '.' ) : array( 'fix', 'Your host won\'t let the plugin store certificates. Ask them to make wp-content/uploads writable and turn on OpenSSL for PHP.' );
	}
	return $out;
}

/** Makes the page as a draft, so nothing goes public until the owner publishes it. */
function wop_make_page() {
	$s = wop_settings();
	if ( $s['page_id'] && 'page' === get_post_type( $s['page_id'] ) && 'trash' !== get_post_status( $s['page_id'] ) ) {
		return $s['page_id'];
	}
	$id = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'draft', 'post_title' => 'Wholesale', 'post_name' => 'wholesale', 'post_content' => "<!-- wp:shortcode -->\n[wholesale_order_form]\n<!-- /wp:shortcode -->" ) );
	if ( $id && ! is_wp_error( $id ) ) {
		$s['page_id'] = $id;
		wop_save_settings( $s );
		return $id;
	}
	return 0;
}

add_action(
	'admin_init',
	function () {
		if ( ! isset( $_REQUEST['wop_do'] ) || 'wholesale-order-page' !== ( $_REQUEST['page'] ?? '' ) || ! current_user_can( 'manage_woocommerce' ) ) {
			return;
		}
		check_admin_referer( 'wop_admin' );
		$do     = sanitize_key( $_REQUEST['wop_do'] );
		$say    = array( 'errors' => array(), 'notes' => array(), 'saved' => '' );
		$result = null;
		if ( 'details' === $do ) {
			nocache_headers();
			header( 'Content-Type: application/json; charset=utf-8' );
			header( 'Content-Disposition: attachment; filename="my-shop-details.json"' );
			echo wp_json_encode( wop_shop_details(), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
			exit;
		} elseif ( 'load' === $do ) {
			$text = trim( (string) wp_unslash( $_POST['wop_json'] ?? '' ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			if ( ! empty( $_FILES['wop_file']['tmp_name'] ) && is_uploaded_file( $_FILES['wop_file']['tmp_name'] ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
				$text = (string) file_get_contents( $_FILES['wop_file']['tmp_name'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			}
			$result = wop_clean_settings( json_decode( preg_replace( '/^\xEF\xBB\xBF/', '', $text ), true ) );
		} elseif ( 'save' === $do ) {
			$in             = (array) wp_unslash( $_POST['wop'] ?? array() ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$in['products'] = array();
			foreach ( (array) ( $in['rows'] ?? array() ) as $id => $row ) {
				if ( ! empty( $row['on'] ) ) {
					$in['products'][] = array( 'id' => (int) $id, 'price' => $row['price'] ?? '', 'set' => $row['set'] ?? 0, 'addon' => ! empty( $row['addon'] ) );
				}
			}
			unset( $in['rows'] );
			$notes = array();
			foreach ( preg_split( '/\R/', (string) ( $in['notes'] ?? '' ) ) as $line ) {
				$bits = explode( ':', $line, 2 );
				if ( isset( $bits[1] ) ) {
					$notes[] = array( 'title' => $bits[0], 'text' => $bits[1] );
				} elseif ( '' !== trim( $line ) ) {
					$say['notes'][] = 'This line was left out because it has no colon after its title: ' . $line;
				}
			}
			$in['notes'] = $notes;
			$result      = wop_clean_settings( $in );
		} elseif ( 'page' === $do ) {
			$say['saved'] = wop_make_page() ? 'Your page is ready as a draft. Open it with the link in the checklist.' : '';
			if ( ! $say['saved'] ) {
				$say['errors'][] = 'WordPress couldn\'t make the page. Make one yourself and put [wholesale_order_form] on it.';
			}
		} elseif ( 'unblock' === $do ) {
			wop_block( sanitize_email( wp_unslash( $_REQUEST['email'] ?? '' ) ), false );
			$say['saved'] = 'Done. Their next certificate will take off sales tax again.';
		}
		if ( $result ) {
			$say['errors'] = $result['errors'];
			$say['notes']  = array_merge( $say['notes'], $result['notes'] );
			if ( ! $result['errors'] ) {
				wop_save_settings( $result['settings'] );
				$say['saved'] = 'Saved. Your wholesale page is using these settings now.';
			}
		}
		set_transient( 'wop_say_' . get_current_user_id(), $say, 60 );
		wp_safe_redirect( wop_admin_url() );
		exit;
	}
);

function wop_admin_page() {
	$s   = wop_settings();
	$say = get_transient( 'wop_say_' . get_current_user_id() );
	delete_transient( 'wop_say_' . get_current_user_id() );
	$do    = function ( $what ) {
		return wp_nonce_url( add_query_arg( 'wop_do', $what, wop_admin_url() ), 'wop_admin' );
	};
	$catalog = wop_catalog();
	$notes   = implode( "\n", array_map( function ( $n ) { return $n['title'] . ': ' . $n['text']; }, $s['notes'] ) );
	$text    = function ( $key, $label, $hint = '', $type = 'text', $extra = '' ) use ( $s ) {
		echo '<tr><th scope="row"><label for="wop-' . esc_attr( $key ) . '">' . esc_html( $label ) . '</label></th><td><input id="wop-' . esc_attr( $key ) . '" name="wop[' . esc_attr( $key ) . ']" type="' . esc_attr( $type ) . '" value="' . esc_attr( $s[ $key ] ) . '" class="' . ( 'number' === $type ? 'small-text' : 'regular-text' ) . '" ' . $extra . '>' . ( $hint ? '<p class="description">' . esc_html( $hint ) . '</p>' : '' ) . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
	};
	$pick = function ( $key, $label, $options ) use ( $s ) {
		echo '<tr><th scope="row"><label for="wop-' . esc_attr( $key ) . '">' . esc_html( $label ) . '</label></th><td><select id="wop-' . esc_attr( $key ) . '" name="wop[' . esc_attr( $key ) . ']">';
		foreach ( $options as $value => $name ) {
			$now = is_bool( $s[ $key ] ) ? ( $s[ $key ] ? '1' : '0' ) : $s[ $key ];
			echo '<option value="' . esc_attr( $value ) . '"' . selected( (string) $now, (string) $value, false ) . '>' . esc_html( $name ) . '</option>';
		}
		echo '</select></td></tr>';
	};
	?>
	<div class="wrap">
		<h1>Wholesale page</h1>
		<?php
		if ( $say ) {
			foreach ( $say['errors'] as $e ) {
				echo '<div class="notice notice-error"><p>' . esc_html( $e ) . '</p></div>';
			}
			if ( $say['errors'] ) {
				echo '<div class="notice notice-warning"><p>Nothing was changed. Fix the lines above and try again.</p></div>';
			}
			foreach ( $say['notes'] as $n ) {
				echo '<div class="notice notice-warning"><p>' . esc_html( $n ) . '</p></div>';
			}
			if ( $say['saved'] ) {
				echo '<div class="notice notice-success"><p>' . esc_html( $say['saved'] ) . '</p></div>';
			}
		}
		?>
		<h2>Checklist</h2>
		<ul id="wop-checklist">
		<?php
		foreach ( wop_checklist() as $c ) {
			$mark = array( 'ok' => array( '✓', '#1e6b34', 'OK' ), 'look' => array( '•', '#8a5a00', 'Look at this' ), 'fix' => array( '✕', '#b3261e', 'Needs fixing' ) )[ $c[0] ];
			echo '<li style="color:' . esc_attr( $mark[1] ) . ';font-size:14px"><strong>' . esc_html( $mark[0] . ' ' . $mark[2] ) . ':</strong> ' . esc_html( $c[1] ) . '</li>';
		}
		?>
		</ul>
		<p>
		<?php if ( $s['page_id'] && get_post( $s['page_id'] ) && 'trash' !== get_post_status( $s['page_id'] ) ) : ?>
			<a class="button" href="<?php echo esc_url( 'publish' === get_post_status( $s['page_id'] ) ? get_permalink( $s['page_id'] ) : get_preview_post_link( $s['page_id'] ) ); ?>">Open my wholesale page</a>
			<a class="button" href="<?php echo esc_url( get_edit_post_link( $s['page_id'] ) ); ?>">Edit or publish it</a>
		<?php else : ?>
			<a class="button button-primary" href="<?php echo esc_url( $do( 'page' ) ); ?>">Make my wholesale page (as a draft)</a>
		<?php endif; ?>
		</p>

		<h2>Let Claude fill this in</h2>
		<ol>
			<li><a class="button" href="<?php echo esc_url( $do( 'details' ) ); ?>">Download my shop details</a> and give the file to Claude. It lists your products and settings, and nothing about your customers.</li>
			<li>Claude gives you back a file called <strong>wholesale-settings.json</strong>. Load it here:</li>
		</ol>
		<form method="post" enctype="multipart/form-data" action="<?php echo esc_url( wop_admin_url() ); ?>">
			<?php wp_nonce_field( 'wop_admin' ); ?>
			<input type="hidden" name="wop_do" value="load">
			<p><label for="wop-file">Settings file</label> <input id="wop-file" type="file" name="wop_file" accept=".json,application/json"></p>
			<details><summary>Or paste it</summary><p><label for="wop-json" class="screen-reader-text">Settings from Claude</label><textarea id="wop-json" name="wop_json" rows="8" class="large-text code"></textarea></p></details>
			<p><button class="button button-primary">Load settings</button></p>
		</form>

		<h2>Or fill it in yourself</h2>
		<form method="post" action="<?php echo esc_url( wop_admin_url() ); ?>">
			<?php wp_nonce_field( 'wop_admin' ); ?>
			<input type="hidden" name="wop_do" value="save">
			<table class="widefat striped" style="max-width:980px">
				<thead><tr><th scope="col">Wholesale</th><th scope="col">Product</th><th scope="col">Retail</th><th scope="col">Wholesale price each</th><th scope="col">In a set</th><th scope="col">Add-on</th></tr></thead>
				<tbody>
				<?php
				foreach ( $catalog as $c ) :
					$row = $s['products'][ $c['id'] ] ?? null;
					$n   = 'wop[rows][' . $c['id'] . ']';
					?>
					<tr>
						<td><input type="checkbox" name="<?php echo esc_attr( $n ); ?>[on]" value="1" aria-label="<?php echo esc_attr( 'Sell ' . $c['name'] . ' wholesale' ); ?>"<?php checked( (bool) $row ); ?>></td>
						<td><?php echo esc_html( $c['name'] . ( 'publish' === $c['status'] ? '' : ' (' . $c['status'] . ')' ) ); ?></td>
						<td><?php echo esc_html( wop_money( $c['retail'] ) ); ?></td>
						<td><input type="number" step="any" min="0" class="small-text" style="width:90px" name="<?php echo esc_attr( $n ); ?>[price]" value="<?php echo esc_attr( $row['price'] ?? '' ); ?>" aria-label="<?php echo esc_attr( 'Wholesale price of ' . $c['name'] ); ?>"></td>
						<td><input type="number" min="1" class="small-text" name="<?php echo esc_attr( $n ); ?>[set]" value="<?php echo esc_attr( ! empty( $row['set'] ) ? $row['set'] : '' ); ?>" placeholder="<?php echo esc_attr( $s['set_size'] ); ?>" aria-label="<?php echo esc_attr( 'How many ' . $c['name'] . ' in a set' ); ?>"></td>
						<td><input type="checkbox" name="<?php echo esc_attr( $n ); ?>[addon]" value="1" aria-label="<?php echo esc_attr( $c['name'] . ' is an add-on' ); ?>"<?php checked( ! empty( $row['addon'] ) ); ?>></td>
					</tr>
				<?php endforeach; ?>
				</tbody>
			</table>
			<p class="description">Add-ons can go in any wholesale order, but don't count toward the minimum number of sets. Leave "In a set" empty to use the number below.<?php echo count( $catalog ) >= 500 ? ' Only your first 500 products are listed. Use the settings file for the rest.' : ''; ?></p>
			<table class="form-table" role="presentation">
				<?php
				$text( 'set_size', 'How many in a set', '', 'number', 'min="1"' );
				$text( 'min_sets', 'Minimum sets in an order', '', 'number', 'min="1"' );
				$text( 'min_total', 'Minimum order total', 'Before shipping. 0 means no minimum total.', 'number', 'min="0" step="any"' );
				$text( 'max_sets', 'Most sets of one product', '', 'number', 'min="1"' );
				$text( 'piece', 'One of them is called a', 'candle, bar, card, print' );
				$text( 'pieces', 'More than one are called', 'candles, bars, cards, prints' );
				$pick( 'made_to_order', 'Stock', array( '0' => 'Shops can only order what I have in stock', '1' => 'I make wholesale to order, so my stock count doesn\'t limit it' ) );
				$text( 'lead_time', 'Lead time', 'For example: 3 to 4 weeks' );
				$pick( 'shipping', 'Shipping', array( 'store' => 'Use my shop\'s normal shipping options', 'sets' => 'Charge a price per set' ) );
				$text( 'ship_base', 'Price per set: base for the box', '', 'number', 'min="0" step="any"' );
				$text( 'ship_per_set', 'Price per set: plus this for every set', '', 'number', 'min="0" step="any"' );
				$pick( 'certificate', 'Resale certificates', array( '1' => 'Let shops add one, and take off sales tax', '0' => 'Don\'t offer it' ) );
				$text( 'certificate_email', 'Send certificates to', 'Empty means ' . get_option( 'admin_email' ), 'email' );
				$pick( 'barcodes', 'Barcodes on your packaging', array( '' => 'Don\'t mention it', 'yes' => 'Yes', 'no' => 'No' ) );
				$text( 'accent', 'Button color', 'Like #1a2b3c. Empty uses your theme\'s button.' );
				$text( 'accent_text', 'Button text color', 'Like #ffffff' );
				?>
				<tr><th scope="row"><label for="wop-intro">Text above the form</label></th><td><textarea id="wop-intro" name="wop[intro]" rows="3" class="large-text"><?php echo esc_textarea( $s['intro'] ); ?></textarea></td></tr>
				<tr><th scope="row"><label for="wop-notes">Extra lines for "How it works"</label></th><td><textarea id="wop-notes" name="wop[notes]" rows="4" class="large-text"><?php echo esc_textarea( $notes ); ?></textarea><p class="description">One per line, title first. For example: Damaged in the mail: send a photo within 7 days and we'll replace it.</p></td></tr>
			</table>
			<p><button class="button button-primary">Save</button></p>
		</form>
		<?php if ( wop_blocked_list() ) : ?>
			<h2>Certificates you turned down</h2>
			<ul>
			<?php foreach ( wop_blocked_list() as $email ) : ?>
				<li><?php echo esc_html( $email ); ?> <a href="<?php echo esc_url( add_query_arg( 'email', rawurlencode( $email ), $do( 'unblock' ) ) ); ?>">Accept their certificates again</a></li>
			<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</div>
	<?php
}

/* ---------- the box on a wholesale order ---------- */

add_action(
	'add_meta_boxes',
	function ( $screen, $post_or_order = null ) {
		$order = $post_or_order instanceof WP_Post ? wc_get_order( $post_or_order->ID ) : $post_or_order;
		if ( ! $order instanceof WC_Order || ! $order->get_meta( '_wop_order' ) ) {
			return;
		}
		add_meta_box(
			'wop-order',
			'Wholesale order',
			function () use ( $order ) {
				$cert  = (string) $order->get_meta( '_wop_cert' );
				$email = $order->get_billing_email();
				if ( 'sent' === $cert ) {
					$line = 'They added a resale certificate. It was emailed to you.';
				} elseif ( 0 === strpos( $cert, 'keep-' ) ) {
					$line = 'They added a resale certificate, but the email to ' . wop_cert_email() . ' failed. It\'s being tried again every hour.';
				} elseif ( $cert ) {
					$line = 'They added a resale certificate. It\'s emailed to you once the order is paid.';
				} else {
					$line = 'No resale certificate on this order.';
				}
				echo '<p>' . esc_html( $line ) . '</p>';
				wp_nonce_field( 'wop_block', '_wop_block' );
				echo '<label><input type="checkbox" name="wop_block" value="1"' . checked( wop_blocked( $email ), true, false ) . '> Charge sales tax on future wholesale orders from ' . esc_html( $email ) . '</label>';
				echo '<p class="description">Tick this if their certificate isn\'t valid, then update the order. Untick it once they send a good one.</p>';
			},
			$screen,
			'side'
		);
	},
	10,
	2
);
add_action(
	'woocommerce_process_shop_order_meta',
	function ( $order_id ) {
		if ( ! isset( $_POST['_wop_block'] ) || ! wp_verify_nonce( sanitize_key( $_POST['_wop_block'] ), 'wop_block' ) || ! current_user_can( 'edit_shop_orders' ) ) {
			return;
		}
		$order = wc_get_order( $order_id );
		$block = ! empty( $_POST['wop_block'] );
		if ( $order && $block !== wop_blocked( $order->get_billing_email() ) ) {
			wop_block( $order->get_billing_email(), $block );
			$order->add_order_note( $block ? 'Certificate turned down: future wholesale orders from this email are charged sales tax.' : 'Certificates from this email are accepted again.' );
		}
	}
);
