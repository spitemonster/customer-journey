import { __ } from '@wordpress/i18n'
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	MediaUpload,
	MediaUploadCheck,
	MediaReplaceFlow,
} from '@wordpress/block-editor'
import { PanelBody, Button, ToolbarButton } from '@wordpress/components'

const ALLOWED_MEDIA_TYPES = ['image', 'video']

export default function Edit({ attributes, setAttributes }) {
	const { label, description, mediaId, mediaType, mediaUrl } = attributes

	const onSelectMedia = (media) =>
		setAttributes({
			mediaId: media.id,
			mediaType: media.type,
			mediaUrl: media.url,
		})

	const onRemoveMedia = () =>
		setAttributes({ mediaId: 0, mediaType: '', mediaUrl: '' })

	return (
		<>
			<BlockControls group="other">
				<MediaUploadCheck>
					{mediaId > 0 ? (
						<MediaReplaceFlow
							mediaId={mediaId}
							mediaURL={mediaUrl}
							allowedTypes={ALLOWED_MEDIA_TYPES}
							accept="image/*,video/*"
							onSelect={onSelectMedia}
							onReset={onRemoveMedia}
							name={__('Replace Media', 'seon')}
						/>
					) : (
						<MediaUpload
							onSelect={onSelectMedia}
							allowedTypes={ALLOWED_MEDIA_TYPES}
							render={({ open }) => (
								<ToolbarButton onClick={open}>
									{__('Add Media', 'seon')}
								</ToolbarButton>
							)}
						/>
					)}
				</MediaUploadCheck>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={__('Media', 'seon')}>
					{mediaUrl && mediaType === 'video' && (
						<video
							src={mediaUrl}
							muted
							loop
							autoPlay
							playsInline
							style={{ width: '100%' }}
						/>
					)}
					{mediaUrl && mediaType === 'image' && (
						<img src={mediaUrl} alt="" style={{ width: '100%' }} />
					)}
					<MediaUploadCheck>
						<MediaUpload
							onSelect={onSelectMedia}
							allowedTypes={ALLOWED_MEDIA_TYPES}
							value={mediaId}
							render={({ open }) => (
								<Button variant="secondary" onClick={open}>
									{mediaId
										? __('Replace Media', 'seon')
										: __('Select Media', 'seon')}
								</Button>
							)}
						/>
					</MediaUploadCheck>
					{mediaId > 0 && (
						<Button
							variant="link"
							isDestructive
							onClick={onRemoveMedia}
						>
							{__('Remove Media', 'seon')}
						</Button>
					)}
				</PanelBody>
			</InspectorControls>

			<li {...blockProps}>
				<div className="customer-journey-tab__toggle">
					<span className="customer-journey-tab__marker">
						<span className="tab-marker-count">
							{order.indexOf(clientId) + 1}
						</span>
					</span>
					<RichText
						tagName="span"
						className="customer-journey-tab__label"
						value={label}
						onChange={(value) => setAttributes({ label: value })}
						placeholder={__('Stage label', 'seon')}
						allowedFormats={[]}
						disableLineBreaks
					/>
				</div>
				<div className="customer-journey-tab__content">
					<RichText
						tagName="div"
						className="customer-journey-tab__description"
						value={description}
						onChange={(value) =>
							setAttributes({ description: value })
						}
						placeholder={__('Describe this stage…', 'seon')}
						allowedFormats={[
							'core/bold',
							'core/italic',
							'core/link',
						]}
					/>
					{mediaUrl && (
						<div className="customer-journey-tab__media">
							{mediaType === 'video' ? (
								<video
									className="customer-journey__video"
									src={mediaUrl}
									muted
									loop
									playsInline
									preload="metadata"
								/>
							) : (
								<img
									className="customer-journey__image"
									src={mediaUrl}
									alt=""
								/>
							)}
						</div>
					)}
				</div>
			</li>
		</>
	)
}
