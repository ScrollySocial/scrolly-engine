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
	$count = count( array_unique( array_column( $items, 'group' ) ) );
	$out[] = $main ? array( 'ok', $count . ( 1 === $count ? ' product' : ' products' ) . ' on the wholesale page.' ) : array( 'fix', 'Pick your wholesale products and prices.' );
	$few   = function ( $names ) {
		$names = array_values( array_unique( $names ) );
		return implode( ', ', array_slice( $names, 0, 5 ) ) . ( count( $names ) > 5 ? ' and ' . ( count( $names ) - 5 ) . ' more' : '' );
	};
	$cannot = $GLOBALS['wop_cannot_order'] ?? array();
	foreach ( array_slice( $cannot, 0, 5 ) as $why ) {
		$out[] = array( 'look', 'Not on the page: ' . $why );
	}
	if ( count( $cannot ) > 5 ) {
		$out[] = array( 'look', ( count( $cannot ) - 5 ) . ' more are not on the page. The Wholesale column in your products list says why.' );
	}
	$dear  = array_column( array_filter( $items, function ( $i ) { return $i['price'] >= $i['retail']; } ), 'name' );
	$empty = array_column( array_filter( $items, function ( $i ) { return null !== $i['left'] && $i['left'] < ( $i['mix'] ? 1 : $i['set'] ); } ), 'name' );
	$light = array_column( array_filter( $items, function ( $i ) { return ! $i['weighs']; } ), 'group_name' );
	if ( $dear ) {
		$out[] = array( 'look', 'The wholesale price isn\'t lower than retail for: ' . $few( $dear ) . '.' );
	}
	if ( $empty ) {
		$out[] = array( 'look', 'There isn\'t enough stock for one set, so shops can\'t order: ' . $few( $empty ) . '.' );
	}
	if ( 'store' === $s['shipping'] && $light ) {
		$out[] = array( 'look', 'Live carrier prices need a weight. These have none: ' . $few( $light ) . '.' );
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
		} elseif ( 'sheet' === $do ) {
			wop_sheet_download();
		} elseif ( 'sheet_load' === $do ) {
			$file = ! empty( $_FILES['wop_sheet']['tmp_name'] ) && is_uploaded_file( $_FILES['wop_sheet']['tmp_name'] ) ? (string) file_get_contents( $_FILES['wop_sheet']['tmp_name'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$read = '' === $file ? array( 'errors' => array( 'Choose your spreadsheet first.' ), 'changes' => array() ) : wop_sheet_read( $file );
			if ( ! $read['errors'] && $read['changes'] ) {
				update_option( 'wop_sheet_job', array( 'todo' => $read['changes'], 'total' => count( $read['changes'] ) ), false );
				wp_safe_redirect( add_query_arg( array( 'wop_do' => 'sheet_next', '_wpnonce' => wp_create_nonce( 'wop_admin' ) ), wop_admin_url() ) );
				exit;
			}
			$say['errors'] = $read['errors'];
			$say['saved']  = $read['errors'] ? '' : 'Your spreadsheet matches what\'s saved, so nothing needed changing.';
		} elseif ( 'sheet_next' === $do ) {
			$total = (int) ( ( (array) get_option( 'wop_sheet_job' ) )['total'] ?? 0 );
			$left  = wop_sheet_work();
			if ( $left ) {
				nocache_headers();
				header( 'Content-Type: text/html; charset=utf-8' );
				echo '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0"><title>Saving</title></head><body style="font:18px sans-serif;padding:40px"><p>Saving ' . (int) ( $total - $left ) . ' of ' . (int) $total . ' products. Keep this page open.</p></body></html>';
				exit;
			}
			$say['saved'] = $total ? 'Saved. ' . $total . ( 1 === $total ? ' product was' : ' products, sizes or colors were' ) . ' changed from your spreadsheet.' : '';
		} elseif ( 'updates' === $do ) {
			$r = wop_update_save( wp_unslash( $_POST['wop_update_order'] ?? '' ), wp_unslash( $_POST['wop_update_email'] ?? '' ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- cleaned inside.
			$say[ $r[0] ? 'saved' : 'notes' ] = $r[0] ? $r[1] : array( $r[1] );
		} elseif ( 'load' === $do ) {
			$text = trim( (string) wp_unslash( $_POST['wop_json'] ?? '' ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			if ( ! empty( $_FILES['wop_file']['tmp_name'] ) && is_uploaded_file( $_FILES['wop_file']['tmp_name'] ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
				$text = (string) file_get_contents( $_FILES['wop_file']['tmp_name'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			}
			$result = wop_clean_settings( json_decode( preg_replace( '/^\xEF\xBB\xBF/', '', $text ), true ) );
		} elseif ( 'save' === $do ) {
			$in             = (array) wp_unslash( $_POST['wop'] ?? array() ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$in['categories'] = array();
			foreach ( (array) ( $in['cats'] ?? array() ) as $id => $row ) {
				$in['categories'][] = array( 'id' => (int) $id ) + (array) $row;
			}
			unset( $in['cats'] );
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
				wop_save_settings( $result['settings'], $result['products'] );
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
	$cats    = get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false ) );
	$path    = function ( $t ) { // Subcategories go under their parent.
		$up = array_reverse( get_ancestors( $t->term_id, 'product_cat', 'taxonomy' ) );
		return strtolower( implode( "\x01", array_map( function ( $id ) { $x = get_term( $id, 'product_cat' ); return $x instanceof WP_Term ? $x->name . $id : ''; }, array_merge( $up, array( $t->term_id ) ) ) ) );
	};
	$sorted  = array_combine( array_map( $path, $cats ), $cats );
	ksort( $sorted, SORT_NATURAL );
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
			<h3>Your whole shop</h3>
			<table class="form-table" role="presentation">
				<?php
				$pick( 'include', 'Which products are wholesale', array( 'chosen' => 'Only the ones I pick', 'all' => 'Everything in my shop, and new products too' ) );
				$text( 'discount', 'Percent off retail', 'For products without a price of their own. 50 means half of retail. 0 means every product needs its own price.', 'number', 'min="0" max="99" step="any"' );
				$text( 'set_size', 'How many in a set', '1 means shops can order any number.', 'number', 'min="1"' );
				$pick( 'mix', 'Sizes, colors and scents', array( '0' => 'Each set is all the same', '1' => 'Can be mixed in a set' ) );
				?>
			</table>
			<h3>Categories</h3>
			<p>Fill in a category only if it's different from your whole shop.</p>
			<table class="widefat striped" style="max-width:980px;display:block;overflow-x:auto;width:fit-content;max-width:100%">
				<thead><tr><th scope="col">Category</th><th scope="col">Wholesale</th><th scope="col">Percent off retail</th><th scope="col">In a set</th><th scope="col">Minimum pieces</th><th scope="col">Mix options</th></tr></thead>
				<tbody>
				<?php
				foreach ( $sorted as $t ) :
					$row  = $s['categories'][ $t->term_id ] ?? array();
					$n    = 'wop[cats][' . $t->term_id . ']';
					$name = wp_specialchars_decode( $t->name );
					$list = function ( $key, $label ) use ( $n, $row, $name ) {
						echo '<select name="' . esc_attr( $n . '[' . $key . ']' ) . '" aria-label="' . esc_attr( $label . ': ' . $name ) . '">';
						foreach ( array( '' => 'Same as my shop', 'yes' => 'Yes', 'no' => 'No' ) as $v => $word ) {
							echo '<option value="' . esc_attr( $v ) . '"' . selected( $row[ $key ] ?? '', $v, false ) . '>' . esc_html( $word ) . '</option>';
						}
						echo '</select>';
					};
					$num = function ( $key, $label ) use ( $n, $row, $name ) {
						echo '<input type="number" min="0" step="' . ( 'discount' === $key ? 'any' : '1' ) . '" class="small-text" name="' . esc_attr( $n . '[' . $key . ']' ) . '" value="' . esc_attr( $row[ $key ] ?? '' ) . '" aria-label="' . esc_attr( $label . ': ' . $name ) . '">';
					};
					?>
					<tr>
						<th scope="row"><?php echo esc_html( ( $t->parent ? '— ' : '' ) . $name . ' (' . $t->count . ')' ); ?></th>
						<td><?php $list( 'include', 'Wholesale' ); ?></td>
						<td><?php $num( 'discount', 'Percent off retail' ); ?></td>
						<td><?php $num( 'set', 'In a set' ); ?></td>
						<td><?php $num( 'min', 'Minimum pieces' ); ?></td>
						<td><?php $list( 'mix', 'Mix options' ); ?></td>
					</tr>
				<?php endforeach; ?>
				</tbody>
			</table>
			<h3>One product</h3>
			<p>Open the product and use its <strong>Wholesale</strong> tab. What you set there wins over the rules here. <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=product' ) ); ?>">Your products list</a> shows what shops pay for each one. To change a few at once, tick them there and pick Edit under Bulk actions.</p>
			<h3>Orders</h3>
			<table class="form-table" role="presentation">
				<?php
				$text( 'min_sets', 'Minimum sets in an order', '', 'number', 'min="1"' );
				$text( 'min_total', 'Minimum order total', 'Before shipping. 0 means no minimum total.', 'number', 'min="0" step="any"' );
				$text( 'max_sets', 'Most sets of one product', '', 'number', 'min="1"' );
				$text( 'piece', 'One of them is called a', 'candle, bar, card, print' );
				$text( 'pieces', 'More than one are called', 'candles, bars, cards, prints' );
				$pick( 'made_to_order', 'Stock', array( '0' => 'Shops can only order what I have in stock', '1' => 'I make wholesale to order, so my stock count doesn\'t limit it' ) );
				$text( 'keep_back', 'Keep back for my regular shop', 'Of each product with a stock count. Shops can\'t order the last ones. Not used when you make to order.', 'number', 'min="0"' );
				$pick( 'accounts', 'Accounts', array( 'optional' => 'Shops can order without one, or make one at checkout', 'required' => 'Shops need one. They make it at checkout' ) );
				$text( 'lead_time', 'Lead time', 'For example: 3 to 4 weeks' );
				$pick( 'shipping', 'Shipping', array( 'store' => 'Use my shop\'s normal shipping options', 'sets' => 'Charge a price per set' ) );
				$text( 'ship_base', 'Price per set: base for the box', '', 'number', 'min="0" step="any"' );
				$text( 'ship_per_set', 'Price per set: plus this for every set', '', 'number', 'min="0" step="any"' );
				$pick( 'certificate', 'Resale certificates', array( '1' => 'Let shops add one, and take off sales tax', '0' => 'Don\'t offer it' ) );
				$pick( 'certificate_keep', 'Ask shops for their certificate', array( '0' => 'With every order', '12' => 'Once a year, if they have an account', '24' => 'Every 2 years, if they have an account', '36' => 'Every 3 years, if they have an account' ) );
				$text( 'certificate_email', 'Send certificates to', 'Empty means ' . get_option( 'admin_email' ), 'email' );
				$pick( 'barcodes', 'Barcodes on your packaging', array( '' => 'Don\'t mention it', 'yes' => 'Yes', 'no' => 'No' ) );
				$pick( 'view', 'How products show first', array( 'photos' => 'Photos side by side', 'list' => 'A quick list with small photos' ) );
				$pick( 'highlights', 'Bestsellers and New', array( '1' => 'Show them first when there are more than 30 products', '0' => 'Don\'t show them' ) );
				$text( 'accent', 'Button color', 'Like #1a2b3c. Empty uses your theme\'s button.' );
				$text( 'accent_text', 'Button text color', 'Like #ffffff' );
				?>
				<tr><th scope="row"><label for="wop-intro">Text above the form</label></th><td><textarea id="wop-intro" name="wop[intro]" rows="3" class="large-text"><?php echo esc_textarea( $s['intro'] ); ?></textarea></td></tr>
				<tr><th scope="row"><label for="wop-notes">Extra lines for "How it works"</label></th><td><textarea id="wop-notes" name="wop[notes]" rows="4" class="large-text"><?php echo esc_textarea( $notes ); ?></textarea><p class="description">One per line, title first. For example: Damaged in the mail: send a photo within 7 days and we'll replace it.</p></td></tr>
			</table>
			<p><button class="button button-primary">Save</button></p>
		</form>
		<h2 id="wop-sheet">Many products at once</h2>
		<ol>
			<li><a class="button" href="<?php echo esc_url( $do( 'sheet' ) ); ?>">Download the spreadsheet</a> and open it in Excel or Google Sheets. Keep a copy: uploading it again puts everything back.</li>
			<li>Change any of these columns: Sell wholesale (yes, no, or only), Wholesale price (12.50 or 40%), In a set, Minimum, Mix options and Add-on. An empty cell follows your rules. Delete the lines you don't want to change, or leave them as they are.</li>
			<li>Save it as CSV and upload it here:</li>
		</ol>
		<form method="post" enctype="multipart/form-data" action="<?php echo esc_url( wop_admin_url() ); ?>">
			<?php wp_nonce_field( 'wop_admin' ); ?>
			<input type="hidden" name="wop_do" value="sheet_load">
			<p><label for="wop-sheet-file">Spreadsheet (CSV)</label> <input id="wop-sheet-file" type="file" name="wop_sheet" accept=".csv,text/csv"></p>
			<p><button class="button button-primary">Upload changes</button></p>
		</form>
		<?php $who = wop_update_who(); ?>
		<h2 id="wop-updates">New versions</h2>
		<p>Add the order number and email from your receipt for this kit, and new versions show up on your Plugins screen with an update button. Your order number and email go to theambitiondepartment.com to check your order. Nothing else is sent.</p>
		<form method="post" action="<?php echo esc_url( wop_admin_url() ); ?>">
			<?php wp_nonce_field( 'wop_admin' ); ?>
			<input type="hidden" name="wop_do" value="updates">
			<p><label for="wop-update-order">Order number</label> <input id="wop-update-order" name="wop_update_order" type="text" inputmode="numeric" style="width:8em" value="<?php echo esc_attr( $who['order'] ); ?>">
			<label for="wop-update-email">Email</label> <input id="wop-update-email" name="wop_update_email" type="email" class="regular-text" value="<?php echo esc_attr( $who['email'] ); ?>">
			<button class="button">Save</button></p>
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
				$who   = array_filter( array( 'Business' => (string) $order->get_meta( '_wop_business' ), 'PO number' => (string) $order->get_meta( '_wop_po' ) ), 'strlen' );
				foreach ( $who as $label => $value ) {
					echo '<p><strong>' . esc_html( $label ) . ':</strong> ' . esc_html( $value ) . '</p>';
				}
				if ( 'kept' === $cert ) {
					$line = 'This order used the resale certificate you got from this shop on ' . $order->get_meta( '_wop_cert_date' ) . '.';
				} elseif ( 'sent' === $cert ) {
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
			if ( $block ) {
				wop_kept_drop( $order->get_customer_id() );
			}
			$order->add_order_note( $block ? 'Certificate turned down: future wholesale orders from this email are charged sales tax.' : 'Certificates from this email are accepted again.' );
		}
	}
);
