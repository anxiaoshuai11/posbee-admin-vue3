<template>
  <b-container  class="p-0">
    <b-row class="w-100 d-flex align-items-center justify-content-between py-40 m-0">
      <b-col lg="4" md=6 sm="6" class="pl-40">
        <b-input-group class="input-group-merge">
          <b-input-group-prepend is-text>
            <feather-icon icon="SearchIcon" size="20" style="color: #D9D9D9"/>
          </b-input-group-prepend>
          <b-form-input placeholder="搜索菜单" style="height: 38px"/>
        </b-input-group>
      </b-col>
      <b-col lg="4" md="6" sm="12" class="d-flex justify-content-end pr-28">
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="danger"
        >
          发布更新
        </b-button>
      </b-col>
    </b-row>
    <Subgroup></Subgroup>
  </b-container>
</template>

<script>
  import Subgroup from './Subgroup'
  export default {
    components: {
      Subgroup
    },
    data() {
      return {

      }
    }
  }

</script>

<style>

</style>
