<?php
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}
global $wpdb;
$wpdb->query( "DROP TABLE IF EXISTS {$wpdb->prefix}agfg_counters" ); // phpcs:ignore WordPress.DB
foreach ( array( 'agfg_site_key', 'agfg_secret_key', 'agfg_fallback_email', 'agfg_problem' ) as $agfg_option ) {
	delete_option( $agfg_option );
}
