<?php
// This file is generated. Do not modify it manually.
return array(
	'customer-journey' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'seon/customer-journey',
		'version' => '0.1.0',
		'title' => 'Customer Journey',
		'category' => 'widgets',
		'icon' => 'groups',
		'description' => 'Display a list of Customer Journey Stage blocks.',
		'example' => array(
			
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'spacing' => array(
				'padding' => true,
				'blockGap' => true
			),
			'color' => array(
				'text' => true,
				'heading' => true,
				'background' => true
			),
			'html' => false,
			'interactivity' => true
		),
		'allowedBlocks' => array(
			'seon/customer-journey-stage'
		),
		'attributes' => array(
			'heading' => array(
				'type' => 'string',
				'default' => ''
			),
			'headingLevel' => array(
				'type' => 'number',
				'default' => 2,
				'enum' => array(
					2,
					3,
					4
				)
			),
			'intro' => array(
				'type' => 'string',
				'default' => ''
			),
			'autoplay' => array(
				'type' => 'boolean',
				'default' => true
			),
			'autoplayInterval' => array(
				'type' => 'number',
				'default' => 5
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'inverse',
				'label' => 'Inverse'
			)
		),
		'textdomain' => 'seon',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php',
		'viewScriptModule' => 'file:./view.js'
	),
	'customer-journey-stage' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'seon/customer-journey-stage',
		'title' => 'Customer Journey Stage',
		'parent' => array(
			'seon/customer-journey'
		),
		'textdomain' => 'seon',
		'icon' => 'editor-ol',
		'description' => 'Display a label, content and media inside a Customer Journey block.',
		'attributes' => array(
			'label' => array(
				'type' => 'string',
				'default' => ''
			),
			'description' => array(
				'type' => 'string',
				'default' => ''
			),
			'mediaId' => array(
				'type' => 'number',
				'default' => 0
			),
			'mediaType' => array(
				'type' => 'string',
				'default' => '',
				'enum' => array(
					'',
					'image',
					'video'
				)
			),
			'mediaUrl' => array(
				'type' => 'string',
				'default' => ''
			),
			'mediaAlt' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'supports' => array(
			'html' => false,
			'reusable' => false
		),
		'editorScript' => 'file:./index.js'
	)
);
