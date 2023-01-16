<template>
  <b-dropdown
    variant="link"
    no-caret
    toggle-class="p-0"
    right
  >
    <template #button-content>
      <feather-icon icon="SettingsIcon"  size="24"/>
    </template>

    <b-dropdown-item :to="{ name: 'apps-todo' }" style="width: 200px">
      <feather-icon icon="AlignJustifyIcon" size="16"/>
      <span class="align-middle ml-50">Todo</span>
    </b-dropdown-item>

    <b-dropdown-item :to="{ name: 'apps-chat' }">
      <feather-icon icon="AlignJustifyIcon" size="16"/>
      <span class="align-middle ml-50">Chat</span>
    </b-dropdown-item>

    <b-dropdown-item :to="{ name: 'apps-email' }">
      <feather-icon icon="AlignJustifyIcon" size="16"/>
      <span class="align-middle ml-50">Email</span>
    </b-dropdown-item>

    <b-dropdown-item :to="{ name: 'apps-calendar' }">
      <feather-icon icon="AlignJustifyIcon" size="16"/>
      <span class="align-middle ml-50">Calendar</span>
    </b-dropdown-item>
  </b-dropdown>
</template>

<script>

  export default {}

</script>

<style>

</style>
