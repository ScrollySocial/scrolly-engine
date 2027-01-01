<?php
// Adds 900 simple products in 12 categories to a copy of the big shop, for 1,200 in all: php -d memory_limit=1G seed-huge.php <from> <to>
// Several can't write to one SQLite file at once, so run it once. Writes to shop-8872.sqlite.
$_SERVER['HTTP_HOST']='localhost:8872';require __DIR__.'/wordpress/wp-load.php';global $wpdb;$wpdb->query('BEGIN');wp_defer_term_counting(true);
$words=['Fig','Pine','Rose','Cedar','Lemon','Sage','Honey','Clove','Amber','Mint','Plum','Basil','Olive','Peach','Birch'];$kinds=['Tea Towel','Apron','Tote','Sticker','Notebook','Pin','Print','Coaster','Vase','Basket','Spoon','Blanket'];
foreach($kinds as $c=>$name){$t=wp_insert_term($name.'s','product_cat');$id=is_wp_error($t)?$t->get_error_data():$t['term_id'];
 for($k=0;$k<75;$k++){$p=new WC_Product_Simple();$p->set_name($words[$k%15]." $name No. ".(1+intdiv($k,15)));$p->set_sku('H'.$c.'-'.(100+$k));$p->set_regular_price((string)(6+$k%20));$p->set_category_ids([$id]);$p->set_weight(6);$p->save();}}
wp_defer_term_counting(false);$wpdb->query('COMMIT');echo "huge shop seeded\n";
