<?php
define('DB_NAME','shop');define('DB_USER','x');define('DB_PASSWORD','x');define('DB_HOST','x');define('DB_CHARSET','utf8mb4');define('DB_COLLATE','');
define('AUTH_KEY','a1');define('SECURE_AUTH_KEY','a2');define('LOGGED_IN_KEY','a3');define('NONCE_KEY','a4');define('AUTH_SALT','a5');define('SECURE_AUTH_SALT','a6');define('LOGGED_IN_SALT','a7');define('NONCE_SALT','a8');
$table_prefix='wp_';
// One shop per port: 8861 to look at, 8862 to 8865 for the four test groups.
$t_port=(int)(explode(':',$_SERVER['HTTP_HOST']??'')[1]??8861);
define('WP_HOME','http://localhost:'.$t_port);define('WP_SITEURL','http://localhost:'.$t_port);
define('DB_PATH',__DIR__.'/../db/shop-'.$t_port.'.sqlite');define('UPLOADS','wp-content/uploads-'.$t_port);define('T_PORT',$t_port);
define('WP_DEBUG',true);define('WP_DEBUG_LOG',true);define('WP_DEBUG_DISPLAY',false);define('DISABLE_WP_CRON',true);define('WP_ENVIRONMENT_TYPE','local');define('AUTOMATIC_UPDATER_DISABLED',true);
if(!defined('ABSPATH'))define('ABSPATH',__DIR__.'/');
require_once ABSPATH.'wp-settings.php';
