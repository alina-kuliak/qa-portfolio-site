<?php
/**
 * Plugin Name: CV site
 * Description: Site bar with navigation and language switcher (stable test hooks), CV styles, no real e-mail on local runs.
 */

// Local and CI runs have no mail server: Contact Form 7 reports success without sending.
// On a real host define CV_SITE_SEND_MAIL in wp-config.php to send messages.
if (!defined('CV_SITE_SEND_MAIL')) {
	add_filter('wpcf7_skip_mail', '__return_true');
}

// Self-healing after seeding: Playground workers can start with a stale Polylang language cache
// (no front page per language) or rewrite rules without language prefixes. Both are cheap to check
// and are rebuilt once when needed, before the request is routed.
add_action('pll_init', function () {
	if ('page' !== get_option('show_on_front') || !get_option('demo_seeded')) {
		return;
	}
	foreach (PLL()->model->get_languages_list() as $language) {
		if (empty($language->page_on_front)) {
			PLL()->model->clean_languages_cache();
			break;
		}
	}
	$rules = (array) get_option('rewrite_rules');
	if (!preg_grep('#\(uk\)#', array_keys($rules))) {
		add_action('init', 'flush_rewrite_rules', 99);
	}
});

// The theme's own template parts duplicate or contradict the site bar: its header has a second menu,
// its footer says "Designed with WordPress" with someone else's social links, and a sticky part adds
// a floating search button. The site bar is the only header; the footer below replaces the theme's.
add_filter('render_block_core/template-part', function ($content, $block) {
	$slug = $block['attrs']['slug'] ?? '';
	if ('footer' === $slug) {
		return cv_site_footer();
	}
	return '';
}, 10, 2);

// On the front page the theme prints the page title ("Home"); show the owner's name instead.
add_filter('render_block_core/post-title', function ($content) {
	if (!is_front_page() || !in_the_loop()) {
		return $content;
	}
	$is_uk = function_exists('pll_current_language') && 'uk' === pll_current_language();
	return sprintf(
		'<h1 class="wp-block-post-title cv-owner" data-testid="owner-name">%s</h1>',
		esc_html($is_uk ? 'Аліна Куляк' : 'Alina Kuliak')
	);
});

function cv_site_footer() {
	$links = array(
		'linkedin' => array('LinkedIn', 'https://www.linkedin.com/in/alina-kuliak'),
		'github'   => array('GitHub', 'https://github.com/alina-kuliak'),
	);
	$is_uk = function_exists('pll_current_language') && 'uk' === pll_current_language();
	$out = '<footer class="cv-footer" data-testid="site-footer"><span>© ' . esc_html(gmdate('Y') . ' ' . ($is_uk ? 'Аліна Куляк' : 'Alina Kuliak')) . '</span><ul>';
	foreach ($links as $key => $link) {
		$out .= sprintf(
			'<li><a href="%s" data-social="%s" target="_blank" rel="noopener noreferrer">%s</a></li>',
			esc_url($link[1]),
			esc_attr($key),
			esc_html($link[0])
		);
	}
	return $out . '</ul></footer>';
}

add_action('wp_enqueue_scripts', function () {
	wp_register_style('cv-site', false);
	wp_enqueue_style('cv-site');
	wp_add_inline_style('cv-site', file_get_contents(__DIR__ . '/cv-site.css'));
});

add_action('wp_body_open', function () {
	if (!function_exists('pll_the_languages') || !function_exists('pll_get_post')) {
		return;
	}

	echo '<header class="demo-bar" data-testid="site-bar">';

	echo '<nav aria-label="Site" data-testid="site-nav"><ul>';
	foreach (array('home', 'experience', 'projects', 'notes', 'contact') as $key) {
		$translated = pll_get_post((int) get_option("demo_page_$key"));
		if ($translated) {
			printf(
				'<li><a href="%s" data-nav="%s">%s</a></li>',
				esc_url(get_permalink($translated)),
				esc_attr($key),
				esc_html(get_the_title($translated))
			);
		}
	}
	echo '</ul></nav>';

	echo '<nav aria-label="Language" data-testid="lang-switcher"><ul>';
	foreach ((array) pll_the_languages(array('raw' => 1, 'hide_if_no_translation' => 0)) as $lang) {
		printf(
			'<li><a href="%s" data-lang="%s" lang="%s"%s>%s</a></li>',
			esc_url($lang['url']),
			esc_attr($lang['slug']),
			esc_attr(str_replace('_', '-', $lang['locale'])),
			$lang['current_lang'] ? ' aria-current="true"' : '',
			esc_html($lang['name'])
		);
	}
	echo '</ul></nav>';

	echo '</header>';
});
