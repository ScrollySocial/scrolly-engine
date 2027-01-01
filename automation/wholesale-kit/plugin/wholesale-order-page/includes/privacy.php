<?php
/** Suggested privacy policy wording, and clearing a shop's certificate when its account or data is deleted. */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_init',
	function () {
		if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
			return;
		}
		$s     = wop_settings();
		$parts = array( 'When you place a wholesale order, we ask for your business name and, if you have one, a purchase order number. We keep them with your order.' );
		if ( $s['certificate'] ) {
			$parts[] = 'If you add a resale certificate, we use it to take sales tax off your order and keep it for our tax records. The file is encrypted on our website and emailed to us once your order is paid.' . ( $s['certificate_keep'] ? ' If you have an account, an encrypted copy stays on our website for up to ' . $s['certificate_keep'] . ' months, so you don\'t have to add it again. You can remove it on the wholesale page.' : ' It is then deleted from our website.' ) . ' If you don\'t finish your order, the file is deleted within about a month.';
		}
		$parts[] = 'Your browser remembers the wholesale order you started for 30 days, on your device only.';
		wp_add_privacy_policy_content( 'Wholesale Order Page', '<p class="privacy-policy-tutorial">Check that this matches how you work: how long you keep certificates, and who can read that inbox.</p><p>' . implode( '</p><p>', array_map( 'esc_html', $parts ) ) . '</p>' );
	}
);

add_action( 'delete_user', 'wop_kept_drop' );
add_filter(
	'wp_privacy_personal_data_erasers',
	function ( $list ) {
		$list['wholesale-order-page'] = array(
			'eraser_friendly_name' => 'Wholesale resale certificate',
			'callback'             => function ( $email ) {
				$user = get_user_by( 'email', $email );
				return array( 'items_removed' => $user && wop_kept_drop( $user->ID ), 'items_retained' => false, 'messages' => array(), 'done' => true );
			},
		);
		return $list;
	}
);
