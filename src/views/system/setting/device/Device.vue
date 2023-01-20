<template>
  <div class="default-card p-40">
    <b-row>
      <b-col cols="12" lg="3" md="4">
        <b-form-group
          label="设备信息"
          label-for="input-default"
        >
          <b-form-input v-model="form.deviceInfo" placeholder="请输入客户名称/电话"/>
        </b-form-group>
      </b-col>
      <b-col cols="12" lg="3" md="4">
        <b-form-group
          label="使用状态"
          label-for="input-default"
        >
          <v-select
            v-model="form.status"
            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
            label="title"
            :options="statusOption"
            :clearable="false"
          />
        </b-form-group>
      </b-col>
    </b-row>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  export default {
    components: {
      vSelect
    },
    data() {
      this.statusOption = [
        {title: '所有状态'},
        {title: '等位中'},
      ]
      return {
        form: {
          deviceInfo: '',
          status: ''
        }
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
</style>
