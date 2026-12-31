<?php
/**
 * Coupons with an "Allowed emails" list: let the cart accept the code before we know the shopper's email (2026-12-31).
 *
 * WooCommerce refuses these codes in the cart because nobody has typed an email yet. This skips the list only while there
 * is no email at all. As soon as an email is typed at checkout (or the shopper is logged in) the list applies again:
 * an email that isn't on it loses the discount, and the order can't go through with it.
 *
 * Paste into WPCode as a PHP snippet, "Run Everywhere", without the first <?php line.
 */
add_filter( 'woocommerce_coupon_get_email_restrictions', function ( $emails ) {

	if ( empty( $emails ) || is_admin() || is_user_logged_in() ) {
		return $emails;
	}

	// Only for shoppers with a cart.
	if ( ! function_exists( 'WC' ) || ! WC()->cart || ! WC()->customer ) {
		return $emails;
	}

	return WC()->customer->get_billing_email() ? $emails : array();
} );
