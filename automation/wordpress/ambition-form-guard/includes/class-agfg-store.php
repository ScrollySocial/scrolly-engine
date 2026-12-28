<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Counters in one small table. The database does the counting, so a burst of simultaneous requests can't slip past
 * (transients read then write, which can). Keys are hashed: no IP address, email or message text is stored.
 */
final class AGFG_Store {
	private static function table(): string {
		global $wpdb;
		return $wpdb->prefix . 'agfg_counters';
	}

	public static function install(): void {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$table = self::table();
		dbDelta( "CREATE TABLE $table (
			counter_key varchar(80) NOT NULL,
			hits bigint unsigned NOT NULL DEFAULT 0,
			expires bigint unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (counter_key),
			KEY expires (expires)
		) {$wpdb->get_charset_collate()};" );
	}

	public static function hash( string $value ): string {
		return substr( hash_hmac( 'sha256', $value, wp_salt( 'nonce' ) ), 0, 40 );
	}

	/** Adds one and returns the new total. A database problem returns 0, so it never blocks a customer. */
	public static function hit( string $key, int $expires ): int {
		global $wpdb;
		$table = self::table();
		// phpcs:disable WordPress.DB
		$ok = $wpdb->query( $wpdb->prepare( "INSERT INTO $table (counter_key, hits, expires) VALUES (%s, 1, %d) ON DUPLICATE KEY UPDATE hits = hits + 1", $key, $expires ) );
		return false === $ok ? 0 : (int) $wpdb->get_var( $wpdb->prepare( "SELECT hits FROM $table WHERE counter_key = %s", $key ) );
		// phpcs:enable
	}

	/** Counts within a fixed window, for example "this visitor, in these 10 minutes". */
	public static function hit_window( string $prefix, string $who, int $seconds ): int {
		$window = intdiv( time(), $seconds );
		return self::hit( "$prefix:$window:" . self::hash( $who ), ( $window + 1 ) * $seconds );
	}

	/** True for the first caller only, until it expires. */
	public static function claim( string $key, int $seconds ): bool {
		global $wpdb;
		$table = self::table();
		// phpcs:disable WordPress.DB
		$wpdb->query( $wpdb->prepare( "DELETE FROM $table WHERE expires > 0 AND expires <= %d", time() ) );
		$added = $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO $table (counter_key, hits, expires) VALUES (%s, 1, %d)", $key, time() + $seconds ) );
		// phpcs:enable
		return 0 !== $added;
	}

	public static function count_blocked( string $reason ): void {
		self::hit( 'blocked:' . gmdate( 'Ymd' ) . ':' . $reason, time() + 30 * DAY_IN_SECONDS );
	}

	/** @return array<string,int> Blocked messages by reason, last 30 days. */
	public static function blocked_totals(): array {
		global $wpdb;
		$table  = self::table();
		$totals = array();
		// phpcs:ignore WordPress.DB
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT counter_key, hits FROM $table WHERE counter_key LIKE %s AND expires > %d", 'blocked:%', time() ) ) as $row ) {
			$reason            = explode( ':', $row->counter_key )[2] ?? '';
			$totals[ $reason ] = ( $totals[ $reason ] ?? 0 ) + (int) $row->hits;
		}
		return $totals;
	}
}
