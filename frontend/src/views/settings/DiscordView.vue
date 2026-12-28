<script setup lang="ts">
import { useSettings } from './useSettings'
import HelpTip from '@/components/HelpTip.vue'
import SaveRow from './SaveRow.vue'

const { settings, save, saved, error } = useSettings()
</script>

<template>
  <form
    class="settings-form"
    @submit.prevent="save(['discord_enabled', 'discord_bot_token', 'discord_client_id', 'discord_command_name', 'discord_post_as_user'])"
  >
    <div class="label-row has-tip">
      <label class="check">
        <input
          type="checkbox"
          :checked="settings.discord_enabled === 'true'"
          @change="settings.discord_enabled = ($event.target as HTMLInputElement).checked ? 'true' : 'false'"
        />
        Enable Discord bot
      </label>
      <HelpTip label="Enable Discord bot">
        Downloads are posted to Discord and aren't saved to the vault.
        Follow or cancel them in the queue.
      </HelpTip>
    </div>
    <label class="field">
      <span class="label">Bot token</span>
      <input v-model="settings.discord_bot_token" type="password" class="input" />
    </label>
    <label class="field">
      <span class="label">Client ID</span>
      <input v-model="settings.discord_client_id" class="input" />
    </label>
    <label class="field">
      <span class="label">Command name</span>
      <input v-model="settings.discord_command_name" placeholder="get" class="input" />
    </label>
    <div class="has-tip">
      <div class="label-row">
        <label class="check">
          <input
            type="checkbox"
            aria-describedby="discord-post-as-user-needs"
            :checked="settings.discord_post_as_user === 'true'"
            @change="settings.discord_post_as_user = ($event.target as HTMLInputElement).checked ? 'true' : 'false'"
          />
          Post downloads as the command sender
        </label>
        <HelpTip label="Post downloads as the command sender">
          Posts use the sender's name and avatar but are still webhook messages.
        </HelpTip>
      </div>
      <p id="discord-post-as-user-needs" class="check-note">The bot needs the <strong>Manage Webhooks</strong> permission.</p>
    </div>
    <SaveRow :saved="saved" :error="error" />
  </form>
</template>
