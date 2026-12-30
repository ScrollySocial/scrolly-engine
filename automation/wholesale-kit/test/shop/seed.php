<?php
define('WP_INSTALLING',true);$_SERVER['HTTP_HOST']='localhost:8861';
require __DIR__.'/wordpress/wp-load.php';require ABSPATH.'wp-admin/includes/upgrade.php';
if(!is_blog_installed()){wp_install('Test Candle Shop','admin','owner@example.test',true,'','test-only-pass');}
echo "installed\n";
