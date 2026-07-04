import { createElement, type ComponentType, type HTMLAttributes } from 'react'

import { useStrings } from './use-strings'
import type { StringKeys, StringVars } from './types'
import { escapeVars } from './utils'

export interface StringProps extends HTMLAttributes<HTMLElement> {
  stringID: StringKeys
  vars?: StringVars
  useRichText?: boolean
  tagName?: ComponentType<HTMLAttributes<HTMLElement>> | keyof JSX.IntrinsicElements
}

export const String = ({
  stringID,
  vars,
  useRichText = false,
  tagName: Tag = 'span',
  ...rest
}: StringProps) => {
  const { getString } = useStrings()
  const safeVars = useRichText ? (escapeVars(vars) as StringVars | undefined) : vars
  const text = getString(stringID, safeVars)

  if (useRichText) {
    return createElement(Tag, { ...rest, dangerouslySetInnerHTML: { __html: text } })
  }

  return createElement(Tag, rest, text)
}

export { Trans } from 'react-i18next'
