import type { Link, LinkGroup } from '#storyblok-components'
import type { StoryblokMultilink, StoryblokRichTextDoc } from '#storyblok-types'
import type { LocationQuery } from 'vue-router'

const isLink = (media: Link | LinkGroup): media is Link => media.component === 'link'
const isLinkGroup = (media: Link | LinkGroup): media is LinkGroup => media.component === 'link_group'

const storyblokEditor = (search: LocationQuery) => '_storyblok' in search

const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp']
const videoExtensions = ['mp4', 'webm', 'ogg', 'mov']

const storyblokAssetType = (filename: string): 'image' | 'video' | 'other' => {
  if (typeof filename !== 'string' || !filename?.trim().length) {
    return 'other'
  }

  const ext = filename.split('.').pop() || ''

  if (imageExtensions.includes(ext)) {
    return 'image'
  }

  if (videoExtensions.includes(ext)) {
    return 'video'
  }

  return 'other'
}

const storyblokImageUrlUpdate = (url: string | null) => {
  if (!url) {
    return ''
  }

  return url.replace('//a.storyblok.com', '//a2.storyblok.com')
}

const storyblokImage = (filename: string | null | undefined, options?: Luca.ImageTransformOptions): string => {
  if (!filename?.length) return ''

  const settings: Luca.ImageTransformOptions = {
    width: 0,
    height: 0,
    smart: false,
    quality: 80,
    blur: 0,
    ...options,
  }

  const filterProperties: Record<string, string> = {
    blur: settings.blur && settings.blur > 0 ? `:blur(${settings.blur})` : '',
    quality: `:quality(${settings.quality})`,
  }

  const filters: string = Object.values(filterProperties)
    .map((item) => item.trim())
    .filter((item) => item.length)
    .join('')

  const transforms = `m/${settings.width}x${settings.height}${settings.smart ? '/smart' : ''}/filters${filters}`
  const path = storyblokImageUrlUpdate(`${filename}/${transforms}`)

  return path
}

const storyblokRichTextContent = (richtext: StoryblokRichTextDoc | undefined): boolean => {
  const firstNode = richtext?.content?.[0]

  return Boolean(firstNode && 'content' in firstNode && firstNode.content?.length)
}

const storyblokSlug = (path: string): string => (['/', ''].includes(path) ? '/home' : path.replace(/\/+$/, ''))

const storyblokImageDimensions = (filename: string | null | undefined): { width: number; height: number } => {
  if (!filename?.length) {
    return {
      width: 0,
      height: 0,
    }
  }

  const parts = filename.split('/')

  if (!parts[5]?.includes('x')) {
    return {
      width: 0,
      height: 0,
    }
  }

  const [width, height] = parts[5].split('x')

  return { width: Number(width), height: Number(height) }
}

const determineHref = (item: StoryblokMultilink) => {
  switch (item.linktype) {
    case 'story': {
      const path = `/${item.cached_url}`.replace('/home', '/').trim()
      return path === '/' ? path : path.replace(/\/$/, '')
    }
    case 'email': {
      return `mailto:${item.email}`
    }
    default: {
      return item.cached_url
    }
  }
}

export {
  determineHref,
  isLink,
  isLinkGroup,
  storyblokAssetType,
  storyblokEditor,
  storyblokImage,
  storyblokImageDimensions,
  storyblokImageUrlUpdate,
  storyblokRichTextContent,
  storyblokSlug,
}
