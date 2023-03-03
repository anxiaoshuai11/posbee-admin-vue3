<template>
  <!--编辑备注-->
  <Modal
    v-model="visible"
    noCloseOnBackdrop
    :title="$t('editRemark')"
    size="md"
    @confirm="$emit('confirm', remark)"
    @cancel="visible = false"
  >
    <b-row class="mb-20">
      <b-col>
        <b-form-group :label="$t('remark')">
          <b-form-textarea
            id="textarea-default"
            v-model="remark"
            placeholder="Textarea"
            rows="6"
          />
        </b-form-group>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  export default {
    props: {
      curItem: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        visible: false,
        remark: ''
      }
    },
    watch: {
      curItem(newVal) {
        this.remark = newVal.remark || ''
      }
    },
    methods: {

    }
  }

</script>

<style lang="scss" scoped>

</style>
