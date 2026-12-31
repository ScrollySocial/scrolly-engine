<?php
// Test shop only: catch mail with its attachments, no outside network, and a payment method that can decline.
add_filter('pre_wp_mail',function($n,$a){
  if(get_option('t_mail_fail')&&str_contains($a['subject'],'esale certificate'))return false;
  $at=[];foreach((array)$a['attachments'] as $k=>$f)$at[]=['name'=>is_string($k)?$k:basename($f),'exists'=>is_file($f),'bytes'=>is_file($f)?filesize($f):0,'onsite'=>basename($f)];
  file_put_contents(ABSPATH.'../mail/mail-'.T_PORT.'.log',json_encode(['to'=>$a['to'],'subject'=>$a['subject'],'message'=>wp_strip_all_tags($a['message']),'attachments'=>$at])."\n",FILE_APPEND);return true;},10,2);
add_filter('pre_http_request',fn($p,$a,$u)=>str_contains($u,'localhost:88')?$p:new WP_Error('offline','no network in tests'),10,3);
add_action('plugins_loaded',function(){ if(!class_exists('WC_Payment_Gateway'))return;
 class T_Gateway extends WC_Payment_Gateway{function __construct(){$this->id='t_card';$this->title='Test card';$this->method_title='Test card';$this->enabled='yes';$this->has_fields=false;$this->supports=['products'];}
  function process_payment($id){ if(get_option('t_decline')){wc_add_notice('Your card was declined.','error');return['result'=>'failure'];}
   $o=wc_get_order($id);$o->payment_complete('t1');WC()->cart->empty_cart();return['result'=>'success','redirect'=>$this->get_return_url($o)];}}
 add_filter('woocommerce_payment_gateways',function($g){$g[]='T_Gateway';return $g;});});
add_action('wp_loaded',function(){ if(!isset($_GET['t_state']))return; $q=$_GET['t_state'];$d=json_decode(file_get_contents('php://input'),true);
 if($q==='opt'){foreach($d as $k=>$v)update_option($k,$v);$r='ok';}
 elseif($q==='order'){$o=wc_get_order((int)$_GET['id']);$r=['status'=>$o->get_status(),'total'=>$o->get_total(),'tax'=>$o->get_total_tax(),'ship'=>$o->get_shipping_total(),'items'=>array_values(array_map(fn($i)=>[$i->get_name(),$i->get_quantity(),(float)$i->get_total(),$i->get_meta('Wholesale')],$o->get_items())),'cert'=>$o->get_meta('_wop_cert'),'exempt'=>$o->get_meta('is_vat_exempt'),'notes'=>array_map(fn($n)=>$n->content,wc_get_order_notes(['order_id'=>$o->get_id()]))];}
 elseif($q==='reset'){foreach(wop_ids_with_answers() as $x){$y=wc_get_product($x);wop_save_product($y,[]);$y->save();}foreach(get_posts(['post_type'=>'page','post_status'=>'any','title'=>'Wholesale','numberposts'=>-1]) as $x)wp_delete_post($x->ID,true);foreach(glob(wop_cert_dir().'/*.bin') as $f)unlink($f);wc_update_product_stock(wc_get_product_id_by_sku('ROSE'),5);$r='ok';}
 elseif($q==='finish'){$o=wc_get_order((int)$_GET['id']);$o->set_customer_id(1);$o->set_status('completed');$o->save();$r='ok';}
 // sales, dates, descriptions and extra photos, so Bestsellers, New and the bigger look have something to show
 elseif($q==='shelf'){global $wpdb;if(!empty($d['old']))$wpdb->query("UPDATE {$wpdb->posts} SET post_date='2025-01-05 10:00:00',post_date_gmt='2025-01-05 10:00:00' WHERE post_type='product'");foreach($d['sold']??[] as $k=>$v)update_post_meta($k,'total_sales',$v);foreach($d['new']??[] as $i=>$k){$w=gmdate('Y-m-d H:i:s',time()-86400*($i+1));$wpdb->update($wpdb->posts,['post_date'=>$w,'post_date_gmt'=>$w],['ID'=>$k]);}foreach($d['text']??[] as $k=>$v)$wpdb->update($wpdb->posts,['post_excerpt'=>$v],['ID'=>$k]);foreach($d['photos']??[] as $k=>$v)update_post_meta($k,'_product_image_gallery',$v);wp_cache_flush();WC_Cache_Helper::get_transient_version('product',true);$r='ok';}
 elseif($q==='again'){$r=html_entity_decode(wp_nonce_url(add_query_arg('order_again',(int)$_GET['id'],wc_get_cart_url()),'woocommerce-order_again'));}
 elseif($q==='recalc'){$o=wc_get_order((int)$_GET['id']);$o->calculate_totals(true);$r=['tax'=>$o->get_total_tax()];}
 elseif($q==='stock'){$r=wc_get_product((int)$_GET['id'])->get_stock_quantity();}
 elseif($q==='setstock'){wc_update_product_stock((int)$_GET['id'],(int)$_GET['n']);$r='ok';}
 elseif($q==='certs'){$r=array_map(fn($f)=>['name'=>basename($f),'head'=>bin2hex(substr(file_get_contents($f),0,8)),'pdf'=>str_contains(file_get_contents($f),'%PDF')],glob(wop_cert_dir().'/*.bin'));}
 elseif($q==='do'){do_action_ref_array($d[0],$d[1]);$r='ok';}
 elseif($q==='age'){foreach(glob(wop_cert_dir().'/*.bin') as $f)touch($f,time()-(int)$_GET['days']*86400);$r='ok';}
 elseif($q==='block'){wop_block($_GET['email'],(bool)$_GET['on']);$r='ok';}
 elseif($q==='lastorder'){$o=wc_get_orders(['limit'=>1,'orderby'=>'id','order'=>'DESC','status'=>'any']);$r=$o?$o[0]->get_id():0;}
 elseif($q==='page'){wp_update_post(['ID'=>(int)$_GET['id'],'post_status'=>'publish']);$r=get_permalink((int)$_GET['id']);}
 wp_send_json($r);},99);
