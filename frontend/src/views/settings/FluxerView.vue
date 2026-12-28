<script setup lang="ts">
import { useSettings } from './useSettings'
import HelpTip from '@/components/HelpTip.vue'
import SaveRow from './SaveRow.vue'

const { settings, save, saved, error } = useSettings()

const keys = [
  'fluxer_enabled',
  'fluxer_bot_token',
  'fluxer_instance_url',
  'fluxer_command_name',
  'fluxer_command_prefix',
  'fluxer_post_as_user',
  'fluxer_delete_command_message',
]

const command = () =>
  `${settings.fluxer_command_prefix || '!'}${settings.fluxer_command_name || 'get'}`
</script>

<template>
  <form class="settings-form" @submit.prevent="save(keys)">
    <div class="label-row has-tip">
      <label class="check">
        <input
          type="checkbox"
          :checked="settings.fluxer_enabled === 'true'"
          @change="settings.fluxer_enabled = ($event.target as HTMLInputElement).checked ? 'true' : 'false'"
        />
        Enable Fluxer bot
      </label>
      <HelpTip label="Enable Fluxer bot">
        Downloads are posted to Fluxer and aren't saved to the vault.
        Follow or cancel them in the queue.
      </HelpTip>
    </div>
    <label class="field">
      <span class="label">Bot token</span>
      <input v-model="settings.fluxer_bot_token" type="password" placeholder="&lt;application_id&gt;.&lt;secret&gt;" class="input" />
    </label>
    <label class="field">
      <span class="label">Instance URL</span>
      <input v-model="settings.fluxer_instance_url" placeholder="https://fluxer.app" class="input" />
    </label>
    <div class="two-col has-tip">
      <label class="field">
        <span class="label">Command prefix</span>
        <input v-model="settings.fluxer_command_prefix" placeholder="!" class="input" />
      </label>
      <div class="field">
        <div class="label-row">
          <label for="fluxer-command" class="label">Command name</label>
          <HelpTip label="Command name">
            Fluxer has no slash commands, so people send <code>{{ command() }} &lt;url&gt;</code>, or
            <code>{{ command() }} image &lt;url&gt;</code> for image sites. Text after the URL becomes the caption.
          </HelpTip>
        </div>
        <input id="fluxer-command" v-model="settings.fluxer_command_name" placeholder="get" class="input" />
      </div>
    </div>
    <div class="has-tip">
      <div class="label-row">
        <label class="check">
          <input
            type="checkbox"
            aria-describedby="fluxer-post-as-user-needs"
            :checked="settings.fluxer_post_as_user === 'true'"
            @change="settings.fluxer_post_as_user = ($event.target as HTMLInputElement).checked ? 'true' : 'false'"
          />
          Post downloads as the command sender
        </label>
        <HelpTip label="Post downloads as the command sender">
          Posts use the sender's name and avatar but are still webhook messages.
        </HelpTip>
      </div>
      <p id="fluxer-post-as-user-needs" class="check-note">The bot needs the <strong>Manage Webhooks</strong> permission.</p>
    </div>
    <div class="has-tip">
      <div class="label-row">
        <label class="check">
          <input
            type="checkbox"
            aria-describedby="fluxer-delete-command-needs"
            :checked="settings.fluxer_delete_command_message !== 'false'"
            @change="settings.fluxer_delete_command_message = ($event.target as HTMLInputElement).checked ? 'true' : 'false'"
          />
          Delete the sender's command message
        </label>
        <HelpTip label="Delete the sender's command message">
          Direct messages are never deleted.
        </HelpTip>
      </div>
      <p id="fluxer-delete-command-needs" class="check-note">The bot needs the <strong>Manage Messages</strong> permission.</p>
    </div>
    <SaveRow :saved="saved" :error="error" />
  </form>
</template>
