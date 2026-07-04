import { useState } from 'react'

import { useAppConfig } from '@poc/framework'
import { String, useStrings } from '@poc/strings'
import { Button, Card } from '@poc/ui-kit'

interface TodoItem {
  id: number
  text: string
  done: boolean
}

export const TodoFeature = () => {
  const { appName } = useAppConfig()
  const { getString } = useStrings()
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [input, setInput] = useState('')

  const addTodo = () => {
    if (!input.trim()) return
    setTodos(prev => [...prev, { id: Date.now(), text: input.trim(), done: false }])
    setInput('')
  }

  const toggleTodo = (id: number) => {
    setTodos(prev => prev.map(todo => (todo.id === id ? { ...todo, done: !todo.done } : todo)))
  }

  const pendingCount = todos.filter(todo => !todo.done).length

  return (
    <Card title={getString('dashboard.todos.title')}>
      <p className="mb-4 text-sm text-gray-500">
        {getString('common.labels.appRunning', { app: appName })}
      </p>
      {pendingCount > 0 ? (
        <String
          className="mb-4 text-sm text-amber-600"
          stringID="dashboard.todos.tooltip"
          tagName="p"
          useRichText
          vars={{ count: pendingCount }}
        />
      ) : null}
      <div className="mb-4 flex gap-2">
        <input
          className="flex-1 rounded-md border border-border px-3 py-2 text-sm"
          placeholder={getString('dashboard.todos.placeholder')}
          value={input}
          onChange={event => setInput(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') addTodo()
          }}
        />
        <Button onClick={addTodo}>{getString('common.buttons.add')}</Button>
      </div>
      <ul className="space-y-2">
        {todos.length === 0 ? (
          <li className="text-sm text-gray-400">{getString('dashboard.todos.empty')}</li>
        ) : (
          todos.map(todo => (
            <li key={todo.id} className="flex items-center gap-2">
              <input checked={todo.done} type="checkbox" onChange={() => toggleTodo(todo.id)} />
              <span className={todo.done ? 'text-gray-400 line-through' : ''}>{todo.text}</span>
            </li>
          ))
        )}
      </ul>
      {todos.length > 0 ? (
        <p className="mt-4 text-sm text-gray-500">
          {getString('dashboard.todos.count', { count: todos.length })}
        </p>
      ) : null}
    </Card>
  )
}
