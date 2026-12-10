<?php
/**
 * Second seed step, run as a normal front-end request after seed.php: now that languages exist,
 * Polylang loads with its rewrite filters and the current static pages, so the language cache
 * (front page per language) and the rewrite rules are rebuilt correctly.
 */
if (!defined('ABSPATH')) {
	require_once '/wordpress/wp-load.php';
}

PLL()->model->clean_languages_cache();
flush_rewrite_rules();

echo "Refreshed\n";
