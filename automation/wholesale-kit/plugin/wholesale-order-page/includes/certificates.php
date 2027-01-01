<?php
/**
 * Resale certificates. A file is encrypted the moment it's uploaded and gets a random name, so nobody can read it from
 * the web even on hosts that ignore .htaccess. It's emailed to the shop once the order is paid or on hold (never for a
 * declined card), and deleted from the site only after the email has been sent.
 *
 * File names: <random>.bin = added, no order yet (deleted after 3 days); hold-<random>.bin = order placed, not paid yet
 * (deleted after 30 days); keep-<random>.bin = the email failed, so it's kept and tried again every hour;
 * shop-<random>.bin = emailed, and kept for the shop's next orders because the owner chose that (certificate_keep months).
 */

defined( 'ABSPATH' ) || exit;

const WOP_CERT_MAX = 8388608; // 8 MB

function wop_cert_dir() {
	$dir = trailingslashit( wp_upload_dir()['basedir'] ) . 'wholesale-certificates';
	if ( ! is_dir( $dir ) ) {
		wp_mkdir_p( $dir );
	}
	if ( is_dir( $dir ) && ! file_exists( $dir . '/index.php' ) ) {
		file_put_contents( $dir . '/index.php', "<?php // Silence.\n" );
		file_put_contents( $dir . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n" );
	}
	return $dir;
}

function wop_cert_lock( $plain ) {
	$iv  = random_bytes( 12 );
	$tag = '';
	$out = openssl_encrypt( $plain, 'aes-256-gcm', hash( 'sha256', wp_salt( 'secure_auth' ) . 'wop', true ), OPENSSL_RAW_DATA, $iv, $tag );
	return false === $out ? false : $iv . $tag . $out;
}

function wop_cert_unlock( $locked ) {
	return openssl_decrypt( substr( $locked, 28 ), 'aes-256-gcm', hash( 'sha256', wp_salt( 'secure_auth' ) . 'wop', true ), OPENSSL_RAW_DATA, substr( $locked, 0, 12 ), substr( $locked, 12, 16 ) );
}

/** Checks an uploaded certificate and stores it. Returns its stored name, null when no file was added, or array( 'error' => message ). */
function wop_cert_save( $file ) {
	if ( ! is_array( $file ) || ! is_scalar( $file['error'] ?? null ) || UPLOAD_ERR_NO_FILE === (int) $file['error'] ) {
		return null;
	}
	$error = (int) $file['error'];
	if ( UPLOAD_ERR_INI_SIZE === $error || UPLOAD_ERR_FORM_SIZE === $error || (int) $file['size'] > WOP_CERT_MAX ) {
		return array( 'error' => 'That certificate file is too big. Please add a file under 8 MB, or a photo of it.' );
	}
	if ( UPLOAD_ERR_OK !== $error || ! is_uploaded_file( $file['tmp_name'] ) ) {
		return array( 'error' => "Your certificate didn't upload. Please choose the file again." );
	}
	$data = (string) file_get_contents( $file['tmp_name'] );
	$type = wop_file_type( substr( $data, 0, 16 ) );
	if ( '' === $type ) {
		return array( 'error' => 'Please add the certificate as a PDF or a photo (JPG, PNG, WebP or HEIC).' );
	}
	$name   = bin2hex( random_bytes( 16 ) ) . '.' . $type . '.bin';
	$locked = function_exists( 'openssl_encrypt' ) ? wop_cert_lock( $data ) : false;
	if ( false === $locked || strlen( $locked ) !== file_put_contents( wop_cert_dir() . '/' . $name, $locked ) ) {
		return array( 'error' => "Your certificate couldn't be saved. Please try again, or order without it and email it to us." );
	}
	return $name;
}

/** Full path of a stored certificate, or '' if it's gone. */
function wop_cert_path( $name ) {
	$name = basename( (string) $name );
	$path = wop_cert_dir() . '/' . $name;
	return '' !== $name && '.bin' === substr( $name, -4 ) && is_file( $path ) ? $path : '';
}

function wop_cert_delete( $name ) {
	$path = wop_cert_path( $name );
	if ( $path ) {
		unlink( $path );
	}
}

function wop_cert_rename( $name, $prefix ) {
	$to = $prefix . preg_replace( '/^(hold|keep|shop)-/', '', basename( $name ) );
	return $to === $name || rename( wop_cert_path( $name ), wop_cert_dir() . '/' . $to ) ? $to : $name;
}

add_action(
	'wop_clean_up',
	function () {
		foreach ( (array) glob( wop_cert_dir() . '/*.bin' ) as $path ) {
			$name = basename( $path );
			if ( wop_is_kept( $name ) ) {
				if ( ! wop_kept_fresh( $name ) ) {
					unlink( $path );
				}
				continue;
			}
			$days = 0 === strpos( $name, 'keep-' ) ? 0 : ( 0 === strpos( $name, 'hold-' ) ? 30 : 3 );
			if ( $days && filemtime( $path ) < time() - $days * DAY_IN_SECONDS ) {
				unlink( $path );
			}
		}
	}
);

/** Emails an order's certificate to the shop, then deletes it from the site. Returns true when it was sent. */
function wop_cert_send( $order, $note ) {
	$name = (string) $order->get_meta( '_wop_cert' );
	$path = wop_cert_path( $name );
	if ( ! $path ) {
		return false;
	}
	$to    = wop_cert_email();
	$keep  = wop_settings()['certificate_keep'] && $order->get_customer_id() && ! wop_blocked( $order->get_billing_email() );
	$plain = wop_cert_unlock( (string) file_get_contents( $path ) );
	$sent  = false;
	if ( false !== $plain ) {
		// A folder with a random name in the server's temporary files, so the attachment can have a readable name.
		$folder = trailingslashit( get_temp_dir() ) . 'wop-' . bin2hex( random_bytes( 12 ) );
		$file   = $folder . '/resale-certificate-order-' . sanitize_file_name( $order->get_order_number() ) . '.' . explode( '.', $name )[1];
		wp_mkdir_p( $folder );
		if ( false !== file_put_contents( $file, $plain ) ) {
			$who  = trim( $order->get_formatted_billing_full_name() . ( $order->get_billing_company() ? ' (' . $order->get_billing_company() . ')' : '' ) );
			$sent = wp_mail(
				$to,
				'Wholesale order #' . $order->get_order_number() . ': resale certificate',
				'Wholesale order #' . $order->get_order_number() . ' from ' . $who . "\n"
					. 'Their resale certificate is attached. ' . $note . "\n\n"
					. 'Open the order: ' . $order->get_edit_order_url() . "\n\n"
					. "If the certificate isn't valid, open the order and tick \"Charge sales tax on future wholesale orders from this email\".\n\n"
					. 'Keep this email: it\'s your record of the certificate. ' . ( $keep ? 'An encrypted copy stays on your website for this shop\'s next orders.' : 'The file is now deleted from your website.' ),
				array( 'Reply-To: ' . $order->get_billing_email() ),
				array( $file )
			);
			unlink( $file );
		}
		rmdir( $folder );
	}
	if ( $sent ) {
		if ( $keep ) {
			wop_kept_drop( $order->get_customer_id() );
			$kept = wop_cert_rename( $name, 'shop-' );
			touch( wop_cert_path( $kept ) );
			update_user_meta( $order->get_customer_id(), '_wop_cert_kept', $kept );
		} else {
			unlink( $path );
		}
		$order->update_meta_data( '_wop_cert', 'sent' );
		$order->save();
		$order->add_order_note( 'The resale certificate was emailed to ' . $to . '.' );
		return true;
	}
	$first = 0 !== strpos( $name, 'keep-' );
	$order->update_meta_data( '_wop_cert', wop_cert_rename( $name, 'keep-' ) );
	$order->save();
	if ( $first ) {
		$order->add_order_note( 'The email with the resale certificate to ' . $to . ' failed. The certificate is safe on your website, and it will be tried again every hour.' );
	}
	if ( ! wp_next_scheduled( 'wop_cert_retry', array( $order->get_id() ) ) ) {
		wp_schedule_single_event( time() + HOUR_IN_SECONDS, 'wop_cert_retry', array( $order->get_id() ) );
	}
	return false;
}

add_action(
	'wop_cert_retry',
	function ( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( $order ) {
			wop_cert_send( $order, 'This email failed the first time, so it is arriving late. Check the certificate before you ship.' );
		}
	}
);

/* ---------- certificates kept for a shop's next orders, when the owner wants that ---------- */

function wop_is_kept( $name ) {
	return 0 === strpos( (string) $name, 'shop-' );
}

function wop_kept_fresh( $name ) {
	$path = wop_cert_path( $name );
	return $path && filemtime( $path ) > time() - wop_settings()['certificate_keep'] * MONTH_IN_SECONDS;
}

/** The certificate kept for this account: its stored name, or ''. */
function wop_kept_cert( $user_id ) {
	$name = $user_id && wop_settings()['certificate_keep'] ? (string) get_user_meta( $user_id, '_wop_cert_kept', true ) : '';
	return wop_is_kept( $name ) && wop_kept_fresh( $name ) ? $name : '';
}

function wop_kept_date( $name ) {
	return wp_date( get_option( 'date_format' ), filemtime( wop_cert_path( $name ) ) );
}

/** Deletes an account's kept certificate. Returns true when there was one. */
function wop_kept_drop( $user_id ) {
	$name = $user_id ? (string) get_user_meta( $user_id, '_wop_cert_kept', true ) : '';
	if ( wop_is_kept( $name ) ) {
		wop_cert_delete( $name );
	}
	return $user_id && delete_user_meta( $user_id, '_wop_cert_kept' );
}

/* ---------- certificates the shop turned down ---------- */

function wop_blocked_list() {
	return array_values( array_filter( (array) get_option( 'wop_tax_blocked', array() ) ) );
}

function wop_blocked( $email ) {
	$email = strtolower( trim( (string) $email ) );
	return '' !== $email && in_array( $email, wop_blocked_list(), true );
}

function wop_block( $email, $block ) {
	$email = strtolower( trim( (string) $email ) );
	$list  = array_diff( wop_blocked_list(), array( $email ) );
	if ( $block && '' !== $email ) {
		$list[] = $email;
		$user   = get_user_by( 'email', $email );
		wop_kept_drop( $user ? $user->ID : 0 );
	}
	update_option( 'wop_tax_blocked', array_values( $list ), false );
}
