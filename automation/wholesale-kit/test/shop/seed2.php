<?php
$_SERVER['HTTP_HOST']='localhost:8861';require __DIR__.'/wordpress/wp-load.php';require_once ABSPATH.'wp-admin/includes/plugin.php';
if(!is_plugin_active('woocommerce/woocommerce.php')){$r=activate_plugin('woocommerce/woocommerce.php');echo is_wp_error($r)?$r->get_error_message():"woo on\n";exit;}
WC_Install::install();WC_Install::create_pages();
foreach(['woocommerce_store_address'=>'1 Test St','woocommerce_store_city'=>'Dallas','woocommerce_default_country'=>'US:TX','woocommerce_store_postcode'=>'75201','woocommerce_currency'=>'USD','woocommerce_calc_taxes'=>'yes','woocommerce_tax_based_on'=>'shipping','woocommerce_enable_guest_checkout'=>'yes','woocommerce_enable_coupons'=>'yes','woocommerce_coming_soon'=>'no','permalink_structure'=>'/%postname%/','woocommerce_manage_stock'=>'yes','woocommerce_weight_unit'=>'oz'] as $k=>$v)update_option($k,$v);
WC_Tax::_insert_tax_rate(['tax_rate_country'=>'US','tax_rate_state'=>'TX','tax_rate'=>'8.2500','tax_rate_name'=>'Sales tax','tax_rate_priority'=>1,'tax_rate_compound'=>0,'tax_rate_shipping'=>1,'tax_rate_order'=>1,'tax_rate_class'=>'']);
$z=new WC_Shipping_Zone();$z->set_zone_name('US');$z->add_location('US','country');$z->save();$i=$z->add_shipping_method('flat_rate');update_option("woocommerce_flat_rate_{$i}_settings",['title'=>'Flat rate','tax_status'=>'taxable','cost'=>'7.95']);$z->add_shipping_method('local_pickup');
$mk=function($n,$sku,$p,$st='publish',$stock=null){$x=new WC_Product_Simple();$x->set_name($n);$x->set_sku($sku);$x->set_regular_price($p);$x->set_status($st);if($stock!==null){$x->set_manage_stock(true);$x->set_stock_quantity($stock);}$x->set_weight(9);return $x->save();};
echo json_encode(['fig'=>$mk('Fig Candle','FIG','18'),'soldout'=>$mk('Pine Candle','PINE','18','publish',0),'stock5'=>$mk('Rose Candle','ROSE','18','publish',5),'draft'=>$mk('Winter Candle','WINTER','18','draft'),'wick'=>$mk('Wick Trimmer','WICK','8')]);
$v=new WC_Product_Variable();$v->set_name('Wax Melts');$v->set_sku('MELT');$a=new WC_Product_Attribute();$a->set_name('Scent');$a->set_options(['Vanilla','Cedar']);$a->set_variation(true);$a->set_visible(true);$v->set_attributes([$a]);$vid=$v->save();
foreach(['Vanilla','Cedar'] as $s){$q=new WC_Product_Variation();$q->set_parent_id($vid);$q->set_attributes(['scent'=>$s]);$q->set_regular_price('9');$q->set_sku('MELT-'.strtoupper($s));$q->save();}
$c=new WC_Coupon();$c->set_code('SAVE20');$c->set_discount_type('percent');$c->set_amount(20);$c->save();
wp_insert_post(['post_type'=>'page','post_status'=>'publish','post_title'=>'Classic Checkout','post_name'=>'classic-checkout','post_content'=>'[woocommerce_checkout]']);
flush_rewrite_rules();echo "\nseeded\n";
