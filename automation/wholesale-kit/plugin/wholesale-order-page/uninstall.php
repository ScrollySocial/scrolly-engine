<?php
/** Deleting the plugin deletes the certificates on the website, except any that were never emailed. Settings stay, in case it comes back. */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

foreach ( (array) glob( trailingslashit( wp_upload_dir()['basedir'] ) . 'wholesale-certificates/*.bin' ) as $wop_path ) {
	if ( 0 !== strpos( basename( $wop_path ), 'keep-' ) ) {
		unlink( $wop_path );
	}
}
delete_metadata( 'user', 0, '_wop_cert_kept', '', true );
delete_option( 'wop_updates' );
delete_option( 'wop_sheet_job' );
delete_transient( 'wop_items' );
