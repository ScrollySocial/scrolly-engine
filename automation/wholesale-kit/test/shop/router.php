<?php
$p=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);$f=__DIR__.$p;
if($p!=='/'&&is_file($f)&&!str_ends_with($f,'.php'))return false;
if(is_dir($f)&&is_file($f.'/index.php')&&$p!=='/'){$_SERVER['SCRIPT_NAME']=rtrim($p,'/').'/index.php';chdir($f);require $f.'/index.php';return;}
if(is_file($f)&&str_ends_with($f,'.php')){chdir(dirname($f));require $f;return;}
$_SERVER['SCRIPT_NAME']='/index.php';require __DIR__.'/index.php';
