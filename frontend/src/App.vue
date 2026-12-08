
<script setup>
import { ref, onMounted } from 'vue'

// Backend API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const API_URL = `${API_BASE_URL}/api/notes`

// Reactive variables
const notes = ref([])
const title = ref('')
const content = ref('')
const editingId = ref(null)

const loading = ref(false)
const saving = ref(false)

const error = ref('')
const success = ref('')

// READ - Get all notes
async function fetchNotes() {
  loading.value = true
  error.value = ''

  try {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error('Failed to load notes')
    }

    notes.value = await response.json()
  } catch (err) {
    error.value = err.message || 'Something went wrong.'
  } finally {
    loading.value = false
  }
}

// CREATE - Add a new note
async function createNote() {
  if (!title.value.trim() || !content.value.trim()) {
    error.value = 'Please enter both title and content.'
    return
  }

  saving.value = true
  error.value = ''
  success.value = ''

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: title.value,
        content: content.value
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create note')
    }

    resetForm()
    await fetchNotes()

    success.value = 'Note created successfully!'
  } catch (err) {
    error.value = err.message || 'Something went wrong.'
  } finally {
    saving.value = false
  }
}

// EDIT - Load note details into the form
function editNote(note) {
  title.value = note.title
  content.value = note.content
  editingId.value = note.id

  error.value = ''
  success.value = ''

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// UPDATE - Save changes to an existing note
async function updateNote() {
  if (!title.value.trim() || !content.value.trim()) {
    error.value = 'Please enter both title and content.'
    return
  }

  saving.value = true
  error.value = ''
  success.value = ''

  try {
    const response = await fetch(`${API_URL}/${editingId.value}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: title.value,
        content: content.value
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update note')
    }

    resetForm()
    await fetchNotes()

    success.value = 'Note updated successfully!'
  } catch (err) {
    error.value = err.message || 'Something went wrong.'
  } finally {
    saving.value = false
  }
}

// DELETE - Remove an existing note
async function deleteNote(id) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this note?'
  )

  if (!confirmed) {
    return
  }

  error.value = ''
  success.value = ''

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete note')
    }

    // Clear the form if the deleted note is being edited
    if (editingId.value === id) {
      resetForm()
    }

    await fetchNotes()

    success.value = 'Note deleted successfully!'
  } catch (err) {
    error.value = err.message || 'Something went wrong.'
  }
}

// Reset the form
function resetForm() {
  title.value = ''
  content.value = ''
  editingId.value = null
}

// Load notes when the page opens
onMounted(() => {
  fetchNotes()
})
</script>

<template>
  <main class="container">
    <header class="page-header">
      <h1>File Management System</h1>
      <p>Manage your notes in one place.</p>
    </header>

    <!-- Create / Edit Note Form -->
    <section class="form-section">
      <h2>{{ editingId ? 'Edit Note' : 'Create New Note' }}</h2>

      <form @submit.prevent="editingId ? updateNote() : createNote()">
        <div class="form-group">
          <label for="title">Note Title</label>

          <input
            id="title"
            v-model="title"
            type="text"
            placeholder="Enter note title"
          />
        </div>

        <div class="form-group">
          <label for="content">Note Content</label>

          <textarea
            id="content"
            v-model="content"
            rows="5"
            placeholder="Write your note here..."
          ></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" :disabled="saving">
            {{
              saving
                ? 'Saving...'
                : editingId
                  ? 'Update Note'
                  : 'Create Note'
            }}
          </button>

          <button
            v-if="editingId"
            type="button"
            class="cancel-button"
            @click="resetForm"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>

    <!-- Success Message -->
    <div v-if="success" class="success-message">
      {{ success }}
    </div>

    <!-- Error Message -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <!-- Notes List -->
    <section class="notes-section">
      <div class="notes-header">
        <h2>My Notes</h2>

        <button
          type="button"
          class="refresh-button"
          @click="fetchNotes"
          :disabled="loading"
        >
          {{ loading ? 'Loading...' : 'Refresh' }}
        </button>
      </div>

      <p v-if="loading" class="empty-message">
        Loading notes...
      </p>

      <p v-else-if="notes.length === 0" class="empty-message">
        No notes found. Create your first note!
      </p>

      <div v-else class="notes-list">
        <article
          v-for="note in notes"
          :key="note.id"
          class="note-card"
        >
          <h3>{{ note.title }}</h3>

          <p class="note-content">{{ note.content }}</p>

          <p class="note-date">
            Created: {{ note.created_at }}
          </p>

          <p class="note-date">
            Updated: {{ note.updated_at }}
          </p>

          <div class="note-actions">
            <button
              type="button"
              class="edit-button"
              @click="editNote(note)"
            >
              Edit
            </button>

            <button
              type="button"
              class="delete-button"
              @click="deleteNote(note.id)"
            >
              Delete
            </button>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.container {
  max-width: 850px;
  margin: 0 auto;
  padding: 40px 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 35px;
}

.page-header h1 {
  color: #1f2937;
  margin-bottom: 8px;
}

.page-header p {
  color: #6b7280;
}

.form-section,
.notes-section {
  background: white;
  padding: 25px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  margin-bottom: 25px;
}

.form-section h2,
.notes-section h2 {
  color: #1f2937;
  margin-top: 0;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  color: #374151;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 15px;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #2563eb;
}

.form-group textarea {
  resize: vertical;
}

.form-actions,
.note-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

button {
  border: none;
  padding: 10px 18px;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  font-size: 14px;
  cursor: pointer;
}

button:hover {
  background: #1d4ed8;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cancel-button,
.refresh-button {
  background: #6b7280;
}

.cancel-button:hover,
.refresh-button:hover {
  background: #4b5563;
}

.success-message,
.error-message {
  padding: 12px 15px;
  border-radius: 6px;
  margin-bottom: 20px;
}

.success-message {
  background: #dcfce7;
  color: #166534;
}

.error-message {
  background: #fee2e2;
  color: #991b1b;
}

.notes-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.notes-header h2 {
  margin-bottom: 0;
}

.empty-message {
  color: #6b7280;
  text-align: center;
  padding: 25px 0;
}

.notes-list {
  display: grid;
  gap: 15px;
}

.note-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 18px;
  background: #f9fafb;
}

.note-card h3 {
  color: #1f2937;
  margin-top: 0;
  margin-bottom: 10px;
}

.note-content {
  color: #4b5563;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.note-date {
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 5px;
}

.note-actions {
  margin-top: 15px;
}

.edit-button {
  background: #2563eb;
}

.delete-button {
  background: #dc2626;
}

.delete-button:hover {
  background: #b91c1c;
}

@media (max-width: 600px) {
  .container {
    padding: 25px 15px;
  }

  .form-section,
  .notes-section {
    padding: 18px;
  }

  .notes-header {
    align-items: flex-start;
  }
}
</style>
