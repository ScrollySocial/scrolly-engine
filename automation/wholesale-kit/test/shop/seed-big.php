<?php
// Turns a copy of the blank shop into a big one: 240 simple products in 6 categories, 60 shirts with 5 sizes x 4 colors.
// php -d memory_limit=1G seed-big.php   (writes to shop-8866.sqlite, a copy of a fresh shop)
$_SERVER['HTTP_HOST']='localhost:8866';require __DIR__.'/wordpress/wp-load.php';global $wpdb;$wpdb->query('BEGIN');
wp_defer_term_counting(true);
$cat=function($n,$up=0){$t=wp_insert_term($n,'product_cat',['parent'=>$up]);return is_wp_error($t)?$t->get_error_data():$t['term_id'];};
$home=$cat('Home');$C=['Candles'=>$cat('Candles',$home),'Diffusers'=>$cat('Diffusers',$home),'Soap'=>$cat('Soap'),'Cards'=>$cat('Cards'),'Mugs'=>$cat('Mugs'),'Jewelry'=>$cat('Jewelry')];$shirts=$cat('Shirts');
$words=['Fig','Pine','Rose','Cedar','Lemon','Sage','Honey','Clove','Amber','Mint'];
foreach($C as $name=>$id)for($k=0;$k<40;$k++){$p=new WC_Product_Simple();$p->set_name($words[$k%10].' '.rtrim($name,'s').' No. '.(1+intdiv($k,10)));$p->set_sku(strtoupper(substr($name,0,3)).'-'.(100+$k));$p->set_regular_price((string)(8+$k%12));$p->set_category_ids([$id]);$p->set_weight(6);
 if($name==='Mugs'){$p->set_manage_stock(true);$p->set_stock_quantity(20);} if($name==='Soap'&&$k===0)$p->set_global_unique_id('036000291452'); $p->save();}
for($k=0;$k<60;$k++){$v=new WC_Product_Variable();$v->set_name($words[$k%10].' Shirt No. '.(1+intdiv($k,10)));$v->set_sku('SHI-'.(100+$k));$v->set_category_ids([$shirts]);$as=[];
 foreach(['Size'=>['S','M','L','XL','2XL'],'Color'=>['Navy','Cream','Olive','Black']] as $n=>$o){$a=new WC_Product_Attribute();$a->set_name($n);$a->set_options($o);$a->set_variation(true);$a->set_visible(true);$as[]=$a;}
 $v->set_attributes($as);$vid=$v->save();
 foreach(['S','M','L','XL','2XL'] as $s)foreach(['Navy','Cream','Olive','Black'] as $c){if($s==='2XL'&&$c==='Olive')continue;$q=new WC_Product_Variation();$q->set_parent_id($vid);$q->set_attributes(['size'=>$s,'color'=>$c]);$q->set_regular_price($s==='2XL'?'32':'28');$q->set_weight(5);$q->save();}}
wp_defer_term_counting(false);$wpdb->query('COMMIT');echo "big shop seeded\n";
