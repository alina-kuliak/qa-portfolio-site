<?php
/**
 * Seeds the CV site: two languages (EN default, UK), linked page/post translations,
 * one Contact Form 7 form per language. Idempotent: does nothing on a second run.
 *
 * Runs in WordPress Playground (blueprint step) or on a real host through WP-CLI:
 *   wp eval-file seed.php && wp eval-file refresh.php
 */
if (!defined('ABSPATH')) {
	// Polylang builds its model on the front end only when languages already exist,
	// so a standalone run loads WordPress in the admin context.
	define('WP_ADMIN', true);
	define('PLL_ADMIN', true);
	require_once '/wordpress/wp-load.php';
}
require_once ABSPATH . 'wp-admin/includes/admin.php';

if (get_option('demo_seeded')) {
	echo "Already seeded\n";
	return;
}
wp_set_current_user(1);

// ---- Languages -------------------------------------------------------------
$model = PLL()->model;
$add_language = function (array $args) use ($model) {
	$result = (isset($model->languages) && method_exists($model->languages, 'add'))
		? $model->languages->add($args)
		: $model->add_language($args);
	if (is_wp_error($result)) {
		echo 'Language error: ' . $result->get_error_message() . "\n";
	}
};
$add_language(array('name' => 'English', 'slug' => 'en', 'locale' => 'en_US', 'rtl' => false, 'term_group' => 0, 'flag' => 'us'));
$add_language(array('name' => 'Українська', 'slug' => 'uk', 'locale' => 'uk', 'rtl' => false, 'term_group' => 1, 'flag' => 'ua'));

// URLs: /experience/ for EN, /uk/dosvid/ for UK, /uk/ for the UK home page;
// never guess the language from the browser.
$pll_settings = array(
	'default_lang'  => 'en',
	'hide_default'  => true,
	'force_lang'    => 1,
	'rewrite'       => true,
	'browser'       => false,
	'redirect_lang' => true,
);
foreach ($pll_settings as $key => $value) {
	PLL()->options[$key] = $value;
}
PLL()->options->save();

// ---- Clean default content ---------------------------------------------------
foreach (get_posts(array('post_type' => array('post', 'page', 'wpcf7_contact_form'), 'post_status' => 'any', 'numberposts' => -1)) as $old) {
	wp_delete_post($old->ID, true);
}

// ---- Block helpers -----------------------------------------------------------
$p = function ($text) {
	return "<!-- wp:paragraph -->\n<p>" . $text . "</p>\n<!-- /wp:paragraph -->\n\n";
};
$h2 = function ($text) {
	return "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">" . esc_html($text) . "</h2>\n<!-- /wp:heading -->\n\n";
};
$h3 = function ($text) {
	return "<!-- wp:heading {\"level\":3} -->\n<h3 class=\"wp-block-heading\">" . $text . "</h3>\n<!-- /wp:heading -->\n\n";
};
$ul = function (array $items, $class = '') {
	$attrs = $class ? ' {"className":"' . $class . '"}' : '';
	$cls   = $class ? ' class="wp-block-list ' . $class . '"' : ' class="wp-block-list"';
	$html  = "<!-- wp:list$attrs -->\n<ul$cls>";
	foreach ($items as $item) {
		$html .= "<!-- wp:list-item --><li>" . $item . "</li><!-- /wp:list-item -->";
	}
	return $html . "</ul>\n<!-- /wp:list -->\n\n";
};
$link = function ($url, $text) {
	return '<a href="' . esc_url($url) . '" target="_blank" rel="noopener">' . esc_html($text) . '</a>';
};

$create = function ($type, $lang, $title, $slug, $content) {
	$id = wp_insert_post(array(
		'post_type'    => $type,
		'post_status'  => 'publish',
		'post_title'   => $title,
		'post_name'    => $slug,
		'post_content' => $content,
	));
	pll_set_post_language($id, $lang);
	return $id;
};
$pair = function ($type, array $en, array $uk) use ($create) {
	$en_id = $create($type, 'en', $en[0], $en[1], $en[2]);
	$uk_id = $create($type, 'uk', $uk[0], $uk[1], $uk[2]);
	pll_save_post_translations(array('en' => $en_id, 'uk' => $uk_id));
	return array('en' => $en_id, 'uk' => $uk_id);
};

$contact_form = function ($title, $locale, array $labels, array $messages) {
	$form = WPCF7_ContactForm::get_template(array('title' => $title, 'locale' => $locale));
	$form->set_properties(array(
		'form'     => sprintf(
			"<label> %s\n    [text* your-name autocomplete:name] </label>\n\n<label> %s\n    [email* your-email autocomplete:email] </label>\n\n<label> %s\n    [textarea* your-message] </label>\n\n[submit \"%s\"]",
			$labels['name'], $labels['email'], $labels['message'], $labels['submit']
		),
		'messages' => array_merge((array) $form->prop('messages'), $messages),
	));
	$form->save();
	return sprintf('<!-- wp:shortcode -->[contact-form-7 id="%d"]<!-- /wp:shortcode -->', $form->id());
};

$github   = 'https://github.com/alina-kuliak';
$linkedin = 'https://www.linkedin.com/in/alina-kuliak';

// ---- Contact forms -----------------------------------------------------------
$form_en = $contact_form(
	'Contact (EN)',
	'en_US',
	array('name' => 'Your name', 'email' => 'Your email', 'message' => 'Message', 'submit' => 'Send'),
	array(
		'mail_sent_ok'     => 'Thank you! Your message has been sent.',
		'validation_error' => 'One or more fields have an error. Please check and try again.',
		'invalid_required' => 'Please fill out this field.',
		'invalid_email'    => 'Please enter a valid email address.',
	)
);
$form_uk = $contact_form(
	'Contact (UK)',
	'uk',
	array('name' => 'Ваше ім’я', 'email' => 'Ваш email', 'message' => 'Повідомлення', 'submit' => 'Надіслати'),
	array(
		'mail_sent_ok'     => 'Дякую! Ваше повідомлення надіслано.',
		'validation_error' => 'Одне або кілька полів містять помилку. Перевірте й спробуйте ще раз.',
		'invalid_required' => 'Заповніть це поле.',
		'invalid_email'    => 'Введіть коректну адресу електронної пошти.',
	)
);

// ---- Pages -------------------------------------------------------------------
$pages = array();

$pages['home'] = $pair('page',
	array('Home', 'home',
		$p('<strong>QA Engineer (Manual + Automation)</strong> · Bratislava, Slovakia · remote')
		. $p('At Flex Reality I tested an EdTech platform for teachers, pupils and schools, a reseller sales portal and a bilingual WordPress marketing site, covering the whole cycle: requirement analysis, test design in TestRail, cross-device testing, release regression and production checks.')
		. $p('I write Playwright + TypeScript UI tests integrated with TestRail and CI, and use AI agents to speed up test writing, review and reporting. Before IT I spent over two years in industrial quality control for Audi and Land Rover suppliers.')
		. $h2('Skills')
		. $ul(array(
			'Functional, regression, smoke and exploratory testing',
			'Cross-browser and cross-device testing (iOS Safari, Android, emulation)',
			'Localization and i18n (UA/EN)',
			'API testing: REST, Postman',
			'Playwright, TypeScript, Page Object Model',
			'Jira, TestRail (incl. API), Confluence',
			'SQL, DBeaver, Chrome DevTools, Git, GitHub Actions',
		), 'cv-skills')
		. $p('This site is also a test object: its Playwright tests run nightly and on demand. ' . $link($github, 'Source code on GitHub') . '.')
	),
	array('Головна', 'golovna',
		$p('<strong>QA-інженерка (Manual + Automation)</strong> · Братислава, Словаччина · віддалено')
		. $p('У Flex Reality тестувала EdTech-платформу для вчителів, учнів і шкіл, портал продажів для партнерів і двомовний маркетинговий сайт на WordPress. Вела весь цикл: аналіз вимог, тест-дизайн у TestRail, тестування на різних пристроях, регресію перед релізом і перевірки на продакшені.')
		. $p('Пишу UI-тести на Playwright + TypeScript з інтеграцією в TestRail і CI, використовую AI-агентів, щоб швидше писати й рев’ювити тести та звіти. До IT понад два роки працювала в контролі якості на виробництві для постачальників Audi і Land Rover.')
		. $h2('Навички')
		. $ul(array(
			'Функціональне, регресійне, смоук- і дослідницьке тестування',
			'Кросбраузерне тестування й тестування на пристроях (iOS Safari, Android, емуляція)',
			'Локалізація та i18n (UA/EN)',
			'Тестування API: REST, Postman',
			'Playwright, TypeScript, Page Object Model',
			'Jira, TestRail (зокрема API), Confluence',
			'SQL, DBeaver, Chrome DevTools, Git, GitHub Actions',
		), 'cv-skills')
		. $p('Цей сайт водночас є об’єктом тестування: його Playwright-тести запускаються щоночі й на вимогу. ' . $link($github, 'Код на GitHub') . '.')
	)
);

$pages['experience'] = $pair('page',
	array('Experience', 'experience',
		$h3('QA Engineer — Flex Reality (EdTech) · Apr 2026 – Dec 2026')
		. $ul(array(
			'Reported 219 bugs in Jira across 4 projects, 59 of them High/Highest; 92% fixed and verified.',
			'Wrote 1,600+ test cases in TestRail and logged 3,400+ results in 28 test runs; ran 12 post-release critical-path passes on dev and production.',
			'Tested a national school contest website before launch (3D map, public voting with OTP login): 53 bugs in 7 working days; prioritized the critical ones with the team, so the site launched on time.',
			'Owned QA for a gamified campaign for schools: 326 test cases, desktop and mobile web (iOS Safari, Android, deep links), 31 bugs.',
			'Tested the WordPress admin panel and content editing of a marketing site, and its move from UA/EN to more locales: translation editing right on the page via a shortcut and in the admin panel, language picker, linked translations. About 70 localization bugs.',
			'Built the Playwright + TypeScript suite with Claude: 200+ tests in two languages, 159 TestRail cases linked. It cut the post-release check from 1.5 hours by hand to about 20 minutes.',
			'Set up AI-assisted QA in Claude Code (6 agents, 9 commands) and wrote 38 Confluence pages: test plan, automation strategy, release notes.',
		))
		. $h3('QA training and practice projects — Mate Academy · Sep 2024 – Mar 2026')
		. $p('Manual testing of web and mobile apps, API testing in Postman, SQL, first Playwright tests.')
		. $h3('Quality Control Specialist — Schnellecke Slovakia (Audi) · Apr 2024 – May 2025')
		. $p('Cut customer quality claims from 10 to 3 per month through inspection to OEM standards.')
		. $h3('Quality Control Specialist — IAC Group Slovakia (Land Rover) · Dec 2022 – Feb 2024')
		. $p('Kept quality while output grew from 250 to 300 units per shift.')
		. $h2('Education')
		. $ul(array(
			'Bachelor’s degrees in Economics (Management) and Philology — Chernivtsi National University, 2018–2022',
			'QA course — Mate Academy: manual QA, API, SQL, mobile testing, JavaScript, Playwright',
		))
	),
	array('Досвід', 'dosvid',
		$h3('QA-інженерка — Flex Reality (EdTech) · квітень – грудень 2026')
		. $ul(array(
			'Завела 219 багів у Jira в 4 проєктах, з них 59 High/Highest; 92% виправлені й перевірені.',
			'Написала понад 1600 тест-кейсів у TestRail і внесла понад 3400 результатів у 28 тест-ранах; провела 12 critical-path перевірок після релізів на dev і продакшені.',
			'Тестувала сайт всеукраїнського шкільного конкурсу перед запуском (3D-карта, голосування з входом через OTP): 53 баги за 7 робочих днів; пріоритизувала з командою критичні, тож сайт запустився вчасно.',
			'Вела QA гейміфікованої акції для шкіл: 326 тест-кейсів, десктоп і мобільний веб (iOS Safari, Android, deep links), 31 баг.',
			'Тестувала адмін-панель WordPress і редагування контенту маркетингового сайту, а також його перехід з UA/EN на нові локалі: редагування перекладів прямо на сторінці через шорткат і в адмінці, вибір мови, зв’язки між перекладами. Близько 70 багів локалізації.',
			'Створила набір тестів Playwright + TypeScript разом із Claude: понад 200 тестів двома мовами, 159 прив’язаних кейсів TestRail. Перевірка після релізу скоротилася з 1,5 години вручну до близько 20 хвилин.',
			'Налаштувала AI-асистоване QA в Claude Code (6 агентів, 9 команд) і написала 38 сторінок у Confluence: тест-план, стратегію автоматизації, release notes.',
		))
		. $h3('Навчання та практичні проєкти з QA — Mate Academy · вересень 2024 – березень 2026')
		. $p('Ручне тестування вебу й мобільних застосунків, тестування API в Postman, SQL, перші тести на Playwright.')
		. $h3('Спеціалістка з контролю якості — Schnellecke Slovakia (Audi) · квітень 2024 – травень 2025')
		. $p('Зменшила кількість рекламацій з 10 до 3 на місяць завдяки перевіркам за стандартами OEM.')
		. $h3('Спеціалістка з контролю якості — IAC Group Slovakia (Land Rover) · грудень 2022 – лютий 2024')
		. $p('Утримувала якість, коли випуск зріс з 250 до 300 виробів за зміну.')
		. $h2('Освіта')
		. $ul(array(
			'Бакалаврат з економіки (менеджмент) і філології — Чернівецький національний університет, 2018–2022',
			'Курс QA — Mate Academy: manual QA, API, SQL, мобільне тестування, JavaScript, Playwright',
		))
	)
);

$pages['projects'] = $pair('page',
	array('Projects', 'projects',
		$h3('This site and its tests')
		. $p('A bilingual WordPress site (Polylang, Contact Form 7) with a Playwright + TypeScript suite: page objects, one spec for both languages, translation and SEO checks, form validation, wp-admin tests, TestRail reporter and GitHub Actions. ' . $link($github, 'GitHub'))
		. $h3('QA portfolio')
		. $p('Test cases, checklists, bug reports, Postman collections and SQL practice from training projects. ' . $link($github . '/Qa-Portfolio', 'Qa-Portfolio'))
	),
	array('Проєкти', 'proekty',
		$h3('Цей сайт і його тести')
		. $p('Двомовний сайт на WordPress (Polylang, Contact Form 7) з набором тестів Playwright + TypeScript: page objects, один тест для обох мов, перевірки перекладів і SEO, валідація форми, тести адмінки, звіт у TestRail і GitHub Actions. ' . $link($github, 'GitHub'))
		. $h3('QA-портфоліо')
		. $p('Тест-кейси, чек-листи, баг-репорти, колекції Postman і практика SQL з навчальних проєктів. ' . $link($github . '/Qa-Portfolio', 'Qa-Portfolio'))
	)
);

$pages['notes'] = $pair('page',
	array('Notes', 'notes', ''),
	array('Нотатки', 'notatky', '')
);

$pages['contact'] = $pair('page',
	array('Contact', 'contact',
		$p('Open to QA Engineer roles, remote or in Bratislava. Write to me here or find me on ' . $link($linkedin, 'LinkedIn') . '.')
		. $form_en
	),
	array('Контакти', 'kontakty',
		$p('Відкрита до позицій QA Engineer: віддалено або в Братиславі. Напишіть мені тут або знайдіть мене в ' . $link($linkedin, 'LinkedIn') . '.')
		. $form_uk
	)
);

// ---- Notes (posts) -----------------------------------------------------------
$pair('post',
	array('How I test translations on a bilingual site', 'testing-translations',
		$p('Every page needs a pair: the language switcher must open the translation of the same page, not the home page.')
		. $p('I also check the html lang attribute, hreflang links in the head, forms and their messages, and the order of words in long titles.')
	),
	array('Як я тестую переклади на двомовному сайті', 'testuvannia-perekladiv',
		$p('У кожної сторінки має бути пара: перемикач мови відкриває переклад тієї самої сторінки, а не головну.')
		. $p('Також перевіряю атрибут lang у html, посилання hreflang у head, форми та їхні повідомлення і порядок слів у довгих заголовках.')
	)
);
$pair('post',
	array('One Playwright test, two languages', 'one-test-two-languages',
		$p('Instead of copying tests for each language, the locale is a Playwright project option, and all texts come from one catalog.')
		. $p('A new language means a new block in the catalog, not a new set of tests.')
	),
	array('Один тест Playwright, дві мови', 'odyn-test-dvi-movy',
		$p('Замість копій тестів для кожної мови локаль задається як опція проєкту Playwright, а всі тексти беруться з одного каталогу.')
		. $p('Нова мова — це новий блок у каталозі, а не новий набір тестів.')
	)
);
$pair('post',
	array('A bug report a developer can act on', 'bug-report',
		$p('A short title with the place and the symptom, exact steps, expected and actual result, environment and a screenshot or video.')
		. $p('Before filing, I search for duplicates and check the requirements once more.')
	),
	array('Баг-репорт, з яким розробнику легко працювати', 'bah-report',
		$p('Короткий заголовок з місцем і симптомом, точні кроки, очікуваний і фактичний результат, середовище та скриншот або відео.')
		. $p('Перед тим як завести баг, шукаю дублікати й ще раз звіряюся з вимогами.')
	)
);

// ---- Site settings -----------------------------------------------------------
update_option('show_on_front', 'page');
update_option('page_on_front', $pages['home']['en']);
update_option('page_for_posts', $pages['notes']['en']);
foreach ($pages as $key => $ids) {
	update_option("demo_page_$key", $ids['en']);
}
update_option('permalink_structure', '/%postname%/');
// Polylang read page_on_front before this script changed it, and its rewrite rules were not
// registered yet: both are rebuilt by refresh.php in a separate front-end request.
update_option('demo_seeded', 1);

echo "Seeded\n";
