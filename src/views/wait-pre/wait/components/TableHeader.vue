<template>
  <b-dropdown
    variant="link"
    no-caret
    toggle-class="p-0"
    right
  >

    <template #button-content>
      <feather-icon icon="SettingsIcon" />
    </template>
    <b-dropdown-item :to="{ name: 'apps-todo' }">
      <feather-icon
        icon="CheckSquareIcon"
        size="16"
      />
      <span class="align-middle ml-50">Todo</span>
    </b-dropdown-item>

    <b-dropdown-item :to="{ name: 'apps-chat' }">
      <feather-icon
        icon="MessageSquareIcon"
        size="16"
      />
      <span class="align-middle ml-50">Chat</span>
    </b-dropdown-item>

    <b-dropdown-item :to="{ name: 'apps-email' }">
      <feather-icon
        icon="MailIcon"
        size="16"
      />
      <span class="align-middle ml-50">Email</span>
    </b-dropdown-item>

    <b-dropdown-item :to="{ name: 'apps-calendar' }">
      <feather-icon
        icon="CalendarIcon"
        size="16"
      />
      <span class="align-middle ml-50">Calendar</span>
    </b-dropdown-item>
  </b-dropdown>
</template>

<script>

  export default {}

</script>

<style>

</style>
