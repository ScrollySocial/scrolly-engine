<?php $_SERVER['HTTP_HOST']='localhost:8861';require __DIR__.'/wordpress/wp-load.php';require_once ABSPATH.'wp-admin/includes/plugin.php';
$r=activate_plugin('wholesale-order-page/wholesale-order-page.php');echo is_wp_error($r)?$r->get_error_message():"plugin on\n";
