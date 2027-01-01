<?php // Fills the practice shop (port 8890 only) with the made-up gift shop. php seed.php <wordpress folder>. Keeps the six real soaps and the test orders.
$_SERVER['HTTP_HOST'] = 'localhost:8890'; require $argv[1] . '/wp-load.php'; require_once ABSPATH . 'wp-admin/includes/image.php';
global $wpdb; $wpdb->query( 'BEGIN' ); wp_defer_term_counting( true ); wp_set_current_user( 1 ); update_option( 'blogname', 'Example Gift Shop' );
add_filter( 'intermediate_image_sizes_advanced', function ( $s ) { return array_intersect_key( $s, array( 'woocommerce_thumbnail' => 1, 'thumbnail' => 1 ) ); } );
$slug = function ( $s ) { return trim( preg_replace( '/[^a-z0-9]+/', '-', str_replace( '&', '', strtolower( $s ) ) ), '-' ); };
$keep = array(); foreach ( wc_get_products( array( 'limit' => -1, 'status' => 'any' ) ) as $p ) { if ( 0 === strpos( $p->get_sku(), 'BAR-10' ) && (int) substr( $p->get_sku(), 4 ) <= 106 ) { $keep[ $p->get_name() ] = $p; } else { foreach ( $p->get_children() as $c ) { wp_delete_post( $c, true ); } $p->delete( true ); } }
$rules = array(); $n = 0;
foreach ( json_decode( file_get_contents( __DIR__ . '/products.json' ), true )['categories'] as $at => $c ) {
	$t = term_exists( $c['name'], 'product_cat' ) ?: wp_insert_term( $c['name'], 'product_cat' ); $t = (int) $t['term_id']; update_term_meta( $t, 'order', $at );
	if ( isset( $c['set'] ) ) { $rules[ $t ] = array( 'include' => '', 'discount' => '', 'set' => $c['set'], 'min' => $c['min'] ?? '', 'mix' => $c['mix'] ?? '' ); }
	foreach ( $c['items'] as $i => $it ) {
		$n++; $opt = isset( $c['sizes'] ) ? array( 'Size' => $c['sizes'] ) : ( isset( $c['colors'] ) ? array( 'Color' => $c['colors'] ) : ( $c['tee'] ?? array() ) );
		$p = $keep[ $it[0] ] ?? ( $opt ? new WC_Product_Variable() : new WC_Product_Simple() );
		if ( ! $p->get_image_id() ) { $f = $slug( $it[0] ); $up = wp_upload_bits( "gift-$f.jpg", null, file_get_contents( __DIR__ . "/img/$f.jpg" ) ); $a = wp_insert_attachment( array( 'post_title' => $it[0], 'post_mime_type' => 'image/jpeg', 'post_status' => 'inherit' ), $up['file'] ); wp_update_attachment_metadata( $a, wp_generate_attachment_metadata( $a, $up['file'] ) ); $p->set_image_id( $a ); }
		$p->set_name( $it[0] ); $p->set_sku( $c['sku'] . '-' . ( 101 + $i ) ); $p->set_category_ids( array( $t ) ); $p->set_menu_order( $i ); $p->set_date_created( time() - ( $it[2] ? 300 + $n : 10 + $i ) * 86400 );
		if ( ! $opt ) { $p->set_regular_price( (string) $c['price'] ); }
		else { $as = array(); foreach ( $opt as $k => $v ) { $a = new WC_Product_Attribute(); $a->set_name( $k ); $a->set_options( $v ); $a->set_visible( true ); $a->set_variation( true ); $as[] = $a; } $p->set_attributes( $as ); }
		$id = $p->save(); update_post_meta( $id, 'total_sales', $it[2] ); $wpdb->update( $wpdb->prefix . 'wc_product_meta_lookup', array( 'total_sales' => $it[2] ), array( 'product_id' => $id ) );
		if ( $opt ) { $rows = array( array() ); foreach ( $opt as $k => $vs ) { $next = array(); foreach ( $rows as $r ) { foreach ( $vs as $v ) { $next[] = $r + array( strtolower( $k ) => $v ); } } $rows = $next; }
			foreach ( $rows as $k => $r ) { $v = new WC_Product_Variation(); $v->set_parent_id( $id ); $v->set_attributes( $r ); $v->set_regular_price( (string) ( is_array( $c['price'] ) ? $c['price'][ $k ] : $c['price'] ) ); $v->set_menu_order( $k ); $v->save(); } WC_Product_Variable::sync( $id ); }
	}
}
$s = get_option( 'wop_settings' ); $s['categories'] = $rules; $s['piece'] = 'piece'; $s['pieces'] = 'pieces'; $s['set_size'] = 12; $s['min_sets'] = 1; $s['min_total'] = 150; $s['mix'] = false; update_option( 'wop_settings', $s );
wp_defer_term_counting( false ); wp_update_term_count_now( get_terms( array( 'taxonomy' => 'product_cat', 'fields' => 'ids', 'hide_empty' => false ) ), 'product_cat' );
$wpdb->query( 'COMMIT' ); delete_transient( 'wop_items' ); WC_Cache_Helper::get_transient_version( 'product', true ); echo $n, ' products', "\n";
