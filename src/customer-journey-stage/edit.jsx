import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function Edit( { attributes, setAttributes } ) {
	const { label, description } = attributes;

	return (
		<div { ...useBlockProps( { className: 'journey-stage' } ) }>
			<RichText
				tagName="div"
				className="journey-stage__label"
				value={ label }
				onChange={ ( value ) => setAttributes( { label: value } ) }
				placeholder={ __( 'Stage label', 'seon' ) }
				allowedFormats={ [] }
				disableLineBreaks
			/>
			<RichText
				tagName="p"
				className="journey-stage__description"
				value={ description }
				onChange={ ( value ) => setAttributes( { description: value } ) }
				placeholder={ __( 'Describe this stage…', 'seon' ) }
				allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
			/>
		</div>
	);
}