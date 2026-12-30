<?php
/** For Claude on a server with WP-CLI: wp wholesale details | load <file> | page | check */

defined( 'ABSPATH' ) || exit;

WP_CLI::add_command(
	'wholesale details',
	function () {
		WP_CLI::line( wp_json_encode( wop_shop_details(), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
	}
);
WP_CLI::add_command(
	'wholesale load',
	function ( $args ) {
		$r = wop_clean_settings( json_decode( (string) file_get_contents( $args[0] ?? '' ), true ) );
		foreach ( $r['notes'] as $n ) {
			WP_CLI::warning( $n );
		}
		if ( $r['errors'] ) {
			WP_CLI::error_multi_line( $r['errors'] );
			WP_CLI::error( 'Nothing was changed.' );
		}
		wop_save_settings( $r['settings'], $r['products'] );
		WP_CLI::success( 'Saved.' );
	}
);
WP_CLI::add_command(
	'wholesale page',
	function () {
		$id = wop_make_page();
		$id ? WP_CLI::success( 'Page ' . $id . ' (' . get_post_status( $id ) . '): ' . get_permalink( $id ) ) : WP_CLI::error( 'The page could not be made.' );
	}
);
WP_CLI::add_command(
	'wholesale check',
	function () {
		foreach ( wop_checklist() as $c ) {
			WP_CLI::line( strtoupper( $c[0] ) . '  ' . $c[1] );
		}
	}
);
