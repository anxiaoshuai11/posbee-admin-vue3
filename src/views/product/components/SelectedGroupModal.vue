<template>
  <Modal
    v-model="visible"
    noCloseOnBackdrop
    title="选择分组"
    size="lg"
    confirmText="下一步"
    @confirm="confirm"
    @cancel="visible = false"
  >
    <b-row style="height: 200px;" class="d-flex align-items-center justify-content-center">
      <b-col lg="3" md="3" sm="12">
        <v-select
          v-model="firstGroup"
          :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
          label="label"
          :options="firstOptions"
          :clearable="false"
          placeholder="一级分组"
        />
      </b-col>
      <b-col lg="3" md="3" sm="12">
        <v-select
          v-model="secondaryGroup"
          :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
          label="label"
          :options="secondaryOptions"
          :clearable="false"
          placeholder="一级分组"
        />
      </b-col>
      <b-col lg="3" md="3" sm="12">
        <v-select
          v-model="thirdGrouping"
          :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
          label="label"
          :options="thirdOptions"
          :clearable="false"
          placeholder="一级分组"
        />
      </b-col>
    </b-row>
  </Modal>
</template>

<script>

  export default {
    data() {
      return {
        visible: false,
        //一级分组
        firstGroup: [],
        //二级分组
        secondaryGroup: [],
        //三级分组
        thirdGrouping: [],
        firstOptions: [],
        secondaryOptions: [],
        thirdOptions: []
      }
    },
    methods: {
      confirm() {

      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
